package com.example.web1.auth.refresh;

public record TokenPair(
        String accessToken,
        String refreshToken,
        String tokenType
) {
}