package com.example.web1.auth;

import com.example.web1.auth.dto.ProfileResponse;
import com.example.web1.user.*;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    private static final Logger log =
            LoggerFactory.getLogger(AuthService.class);

    public AuthService(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder
    ) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional
    public User register(String username, String email, String password) {

        if (userRepository.existsByUsername(username)) {
            log.warn("Registration failed: username already exists");
            throw new ConflictException("Username already exists");
        }

        if (userRepository.existsByEmail(email)) {

            log.warn("Registration failed: email already exists");

            throw new ConflictException("Email already exists");
        }

        String hash = passwordEncoder.encode(password);

        User user = new User(
                username,
                hash,
                Role.USER,
                email
        );

        User savedUser = userRepository.save(user);

        log.info("User registration requested successfully: {}", username);

        return savedUser;
    }

    @Transactional(readOnly = true)
    public ProfileResponse getProfile(String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new BadCredentialsException("Invalid credentials"));
        return new ProfileResponse(user.getUserName(), user.getEmail(), user.getRole());
    }

    @Transactional(readOnly = true)
    public User login(String username, String password) {

        User user = userRepository.findByUsername(username)
                .orElse(null);

        if (user == null ||
                !passwordEncoder.matches(password, user.getPasswordHash())) {

            log.warn("Login failed: invalid credentials");

            throw new BadCredentialsException("Invalid credentials");
        }

        log.info("User logged in: {}", username);

        return user;
    }
}
