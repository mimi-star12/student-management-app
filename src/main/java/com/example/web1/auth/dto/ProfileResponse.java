package com.example.web1.auth.dto;

import com.example.web1.user.Role;

public record ProfileResponse(String username, String email, Role role) {
}
