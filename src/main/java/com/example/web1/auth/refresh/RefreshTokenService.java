package com.example.web1.auth.refresh;

import com.example.web1.user.User;
import com.example.web1.auth.jwt.JwtService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.time.Instant;
import java.util.Base64;
import java.util.HexFormat;

@Service
public class RefreshTokenService {

    private static final Logger log =
            LoggerFactory.getLogger(RefreshTokenService.class);

    private final RefreshTokenRepository repository;
    private final JwtService jwtService;

    private final SecureRandom secureRandom = new SecureRandom();

    private final long refreshExpirationMs;

    public RefreshTokenService(
            RefreshTokenRepository repository,
            JwtService jwtService,
            @Value("${jwt.refresh-expiration-ms}")
            long refreshExpirationMs
    ) {
        this.repository = repository;
        this.jwtService = jwtService;
        this.refreshExpirationMs = refreshExpirationMs;
    }

    private String generateToken() {

        byte[] bytes = new byte[32];

        secureRandom.nextBytes(bytes);

        return Base64.getUrlEncoder()
                .withoutPadding()
                .encodeToString(bytes);
    }

    private String hashToken(String token) {

        try {
            MessageDigest digest =
                    MessageDigest.getInstance("SHA-256");

            byte[] hash = digest.digest(
                    token.getBytes(StandardCharsets.UTF_8)
            );

            return HexFormat.of().formatHex(hash);

        } catch (Exception e) {
            throw new IllegalStateException(
                    "Cannot hash refresh token", e
            );
        }
    }

    @Transactional
    public String createRefreshToken(User user) {

        String rawToken = generateToken();

        RefreshToken refreshToken = new RefreshToken(
                hashToken(rawToken),
                user,
                Instant.now().plusMillis(refreshExpirationMs)
        );

        repository.save(refreshToken);

        log.info("Refresh token creation requested for user: {}",
                user.getUserName());

        return rawToken;
    }

    @Transactional
    public TokenPair refresh(String rawToken) {

        if (rawToken == null || rawToken.isBlank()) {

            log.warn("Refresh failed: empty refresh token");

            throw new BadCredentialsException(
                    "Invalid refresh token"
            );
        }

        String hash = hashToken(rawToken);

        RefreshToken stored = repository
                .findAndLockByTokenHash(hash)
                .orElseThrow(() -> {

                    log.warn("Refresh failed: token not found");

                    return new BadCredentialsException(
                            "Invalid refresh token"
                    );
                });

        if (!stored.getExpiresAt().isAfter(Instant.now())) {

            log.warn("Refresh failed: token expired");

            throw new BadCredentialsException(
                    "Refresh token expired"
            );
        }

        User user = stored.getUser();

        repository.delete(stored);

        // Выполняем удаление до создания нового токена.
        repository.flush();

        String newRefreshToken = createRefreshToken(user);
        String newAccessToken =
                jwtService.generateAccessToken(user);

        log.info("Refresh token rotation requested for user: {}",
                user.getUserName());

        return new TokenPair(
                newAccessToken,
                newRefreshToken,
                "Bearer"
        );
    }

    @Transactional
    public void revoke(String rawToken) {

        if (rawToken == null || rawToken.isBlank()) {
            log.warn("Logout requested with empty refresh token");
            return;
        }

        String hash = hashToken(rawToken);

        repository.findAndLockByTokenHash(hash)
                .ifPresentOrElse(
                        token -> {
                            repository.delete(token);

                            log.info("Refresh token revocation requested for user: {}",
                                    token.getUser().getUserName());
                        },
                        () -> log.warn("Logout requested with unknown refresh token")
                );
    }
}