package com.example.web1.auth;

import com.example.web1.auth.dto.*;
import com.example.web1.auth.jwt.JwtService;
import com.example.web1.auth.refresh.RefreshTokenService;
import com.example.web1.auth.refresh.TokenPair;
import com.example.web1.user.User;

import jakarta.validation.Valid;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;
    private final JwtService jwtService;
    private final RefreshTokenService refreshTokenService;

    public AuthController(
            AuthService authService,
            JwtService jwtService,
            RefreshTokenService refreshTokenService
    ) {
        this.authService = authService;
        this.jwtService = jwtService;
        this.refreshTokenService = refreshTokenService;
    }

    @PostMapping("/register")
    public ResponseEntity<String> register(
            @Valid @RequestBody RegisterRequest request
    ) {
        authService.register(
                request.username(),
                request.email(),
                request.password()
        );

        return ResponseEntity.status(201)
                .body("User registered successfully");
    }

    @PostMapping("/login")
    public ResponseEntity<TokenPair> login(
            @Valid @RequestBody LoginRequest request
    ) {
        User user = authService.login(
                request.username(),
                request.password()
        );

        String accessToken =
                jwtService.generateAccessToken(user);

        String refreshToken =
                refreshTokenService.createRefreshToken(user);

        return ResponseEntity.ok(
                new TokenPair(
                        accessToken,
                        refreshToken,
                        "Bearer"
                )
        );
    }

    @PostMapping("/refresh")
    public ResponseEntity<TokenPair> refresh(
            @Valid @RequestBody RefreshRequest request
    ) {
        TokenPair tokens = refreshTokenService.refresh(
                request.refreshToken()
        );

        return ResponseEntity.ok(tokens);
    }

    @PostMapping("/logout")
    public ResponseEntity<Void> logout(
            @Valid @RequestBody RefreshRequest request
    ) {
        refreshTokenService.revoke(request.refreshToken());

        return ResponseEntity.noContent().build();
    }

}