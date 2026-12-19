package com.example.web1.user;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.security.Principal;
import java.util.List;

@RestController
@RequestMapping(UserAdminController.PATH)
@SecurityRequirement(name = "bearerAuth")
public class UserAdminController {
    public static final String PATH = "/api/admin/users";

    private final UserAdminService userAdminService;

    public UserAdminController(UserAdminService userAdminService) {
        this.userAdminService = userAdminService;
    }

    @Operation(summary = "Получить список пользователей")
    @GetMapping
    public List<UserSummary> listUsers() {
        return userAdminService.listUsers();
    }

    @Operation(summary = "Назначить пользователя администратором")
    @PostMapping("/{userId}/promote")
    public UserSummary promoteUser(@PathVariable Long userId, Principal principal) {
        return userAdminService.promoteUser(userId, principal.getName());
    }
}
