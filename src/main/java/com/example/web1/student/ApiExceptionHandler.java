package com.example.web1.student;

import com.fasterxml.jackson.annotation.JsonInclude;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.BindException;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestControllerAdvice
public class ApiExceptionHandler {

    @ExceptionHandler(StudentException.class)
    public ResponseEntity<ErrorResponse> handleStudentError(StudentException exception) {
        HttpStatus status = switch (exception.code()) {
            case STUDENT_NOT_FOUND -> HttpStatus.NOT_FOUND;
            case DUPLICATE_ISU -> HttpStatus.CONFLICT;
        };
        var body = new ErrorResponse(new ErrorMessage(exception.getMessage(), exception.code().name(), null));
        return ResponseEntity.status(status).body(body);
    }

    @ExceptionHandler(BindException.class)
    @ResponseStatus(HttpStatus.BAD_REQUEST)
    public ErrorResponse handleValidation(BindException exception) {
        List<ValidationIssue> issues = exception.getBindingResult()
                .getAllErrors()
                .stream()
                .map(error -> new ValidationIssue(
                        error instanceof FieldError fieldError ? fieldError.getField() : null,
                        error.getDefaultMessage()))
                .toList();

        String message = issues.isEmpty() ? "Проверьте данные формы." : issues.getFirst().message();
        return new ErrorResponse(new ErrorMessage(message, "VALIDATION_FAILED", issues));
    }

    @ExceptionHandler(IllegalArgumentException.class)
    @ResponseStatus(HttpStatus.BAD_REQUEST)
    public ErrorResponse handleIllegalArgument(IllegalArgumentException exception) {
        return error(exception.getMessage());
    }

    private ErrorResponse error(String message) {
        return new ErrorResponse(new ErrorMessage(message, null, null));
    }

    public record ErrorResponse(ErrorMessage error) {
    }

    @JsonInclude(JsonInclude.Include.NON_NULL)
    public record ErrorMessage(String message, String code, List<ValidationIssue> issues) {
    }

    @JsonInclude(JsonInclude.Include.NON_NULL)
    public record ValidationIssue(String field, String message) {
    }
}
