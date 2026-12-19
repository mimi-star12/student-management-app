package com.example.web1.user;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;

import org.eclipse.persistence.annotations.Cache;
import org.eclipse.persistence.annotations.Convert;
import org.eclipse.persistence.annotations.Converter;
import org.eclipse.persistence.config.CacheIsolationType;

@Entity
@Table(name = "users")
@Cache(isolation = CacheIsolationType.ISOLATED)
@Converter(name = "postgresUserRole", converterClass = PostgresRoleConverter.class)
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank(message = "Имя пользователя обязательно")
    @Size(
            min = 3,
            max = 50,
            message = "Имя пользователя должно содержать от 3 до 50 символов"
    )
    @Pattern(
            regexp = "[A-Za-z0-9_]+",
            message = "Имя пользователя может содержать только латинские буквы, цифры и _"
    )
    @Column(nullable = false, unique = true, length = 50)
    private String username;

    @NotBlank(message = "Email обязателен")
    @Email(message = "Некорректный формат email")
    @Size(max = 255, message = "Email не должен превышать 255 символов")
    @Column(nullable = false, unique = true, length = 255)
    private String email;

    @NotBlank(message = "Хеш пароля обязателен")
    @Column(nullable = false)
    private String passwordHash;

    @NotNull(message = "Роль пользователя обязательна")
    @Convert("postgresUserRole")
    @Column(nullable = false, columnDefinition = "user_role NOT NULL")
    private Role role;

    protected User() {
    }

    public User(String userName, String passwordHash, Role role, String email) {
        this.username = userName;
        this.passwordHash = passwordHash;
        this.role = role;
        this.email = email;
    }

    public Long getId() {
        return id;
    }

    public String getUserName() {
        return username;
    }

    public String getPasswordHash() {
        return passwordHash;
    }

    public Role getRole() {
        return role;
    }

    public String getEmail() {
        return email;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public void setUserName(String userName) {
        this.username = userName;
    }

    public void setPasswordHash(String passwordHash) {
        this.passwordHash = passwordHash;
    }

    public void setRole(Role role) {
        this.role = role;
    }

    public void setEmail(String email) {
        this.email = email;
    }


}

