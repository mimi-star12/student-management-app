package com.example.web1.auth.dto;

public record AccessTokenResponse(
        String accessToken,
        String tokenType
) {
}