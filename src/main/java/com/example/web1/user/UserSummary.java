package com.example.web1.user;

public record UserSummary(Long id, String username, Role role) {
    static UserSummary from(User user) {
        return new UserSummary(user.getId(), user.getUserName(), user.getRole());
    }
}
