package com.example.web1.student;

import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;

import java.util.Optional;

public interface StudentRepository extends JpaRepository<Student, Long> {

    Optional<Student> findByIsuId(String isuId);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    Optional<Student> findForUpdateByIsuId(String isuId);

    boolean existsByIsuId(String isuId);
}
