package com.example.web1.auth.refresh;

import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;

import jakarta.persistence.LockModeType;

import java.util.Optional;

public interface RefreshTokenRepository
        extends JpaRepository<RefreshToken, Long> {

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("""
            SELECT t
            FROM RefreshToken t
            JOIN FETCH t.user
            WHERE t.tokenHash = :hash
            """)
    Optional<RefreshToken> findAndLockByTokenHash(
            @Param("hash") String hash
    );
}
