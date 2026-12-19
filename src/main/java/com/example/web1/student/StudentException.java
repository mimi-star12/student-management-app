package com.example.web1.student;

final class StudentException extends RuntimeException {
    enum Code {
        STUDENT_NOT_FOUND,
        DUPLICATE_ISU
    }

    private final Code code;

    StudentException(Code code, String message) {
        super(message);
        this.code = code;
    }

    Code code() {
        return code;
    }
}
