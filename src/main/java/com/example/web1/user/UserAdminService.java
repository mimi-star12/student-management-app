package com.example.web1.user;

import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class UserAdminService {
    private final UserRepository userRepository;

    public UserAdminService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @Transactional(readOnly = true)
    public List<UserSummary> listUsers() {
        return userRepository.findAll(Sort.by("username")).stream()
                .map(UserSummary::from)
                .toList();
    }

    @Transactional
    public UserSummary promoteUser(Long userId, String currentUsername) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));

        if (user.getUserName().equals(currentUsername)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN);
        }

        user.setRole(Role.ADMIN);
        return UserSummary.from(user);
    }
}
