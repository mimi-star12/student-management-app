package com.example.web1.student.validation;

import com.example.web1.student.dto.StudentDto;
import jakarta.validation.ConstraintValidator;
import jakarta.validation.ConstraintValidatorContext;

import java.time.LocalDate;

public class DormitoryDetailsValidator
        implements ConstraintValidator<ValidDormitoryDetails, StudentDto> {

    private static final LocalDate MIN_DATE = LocalDate.of(2020, 1, 1);
    private static final LocalDate MAX_DATE = LocalDate.of(2035, 12, 31);

    @Override
    public boolean isValid(StudentDto student, ConstraintValidatorContext context) {
        if (student == null || !Boolean.TRUE.equals(student.livesInDormitory())) {
            return true;
        }

        context.disableDefaultConstraintViolation();
        boolean valid = true;

        if (student.dormitoryNumber() == null || student.dormitoryNumber() <= 0) {
            addViolation(
                    context,
                    "dormitoryNumber",
                    "Номер общежития должен быть положительным целым числом"
            );
            valid = false;
        }

        if (student.roomNumber() == null || student.roomNumber() <= 0) {
            addViolation(
                    context,
                    "roomNumber",
                    "Номер комнаты должен быть положительным целым числом"
            );
            valid = false;
        }

        valid = validateDate(
                student.settlementStart(),
                "settlementStart",
                "Дата заселения",
                context
        ) && valid;

        valid = validateDate(
                student.settlementEnd(),
                "settlementEnd",
                "Дата выселения",
                context
        ) && valid;

        if (student.settlementStart() != null
                && student.settlementEnd() != null
                && student.settlementEnd().isBefore(student.settlementStart())) {
            addViolation(
                    context,
                    "settlementEnd",
                    "Дата выселения не может быть раньше даты заселения"
            );
            valid = false;
        }

        return valid;
    }

    private boolean validateDate(
            LocalDate date,
            String field,
            String fieldName,
            ConstraintValidatorContext context
    ) {
        if (date == null) {
            addViolation(context, field, fieldName + " обязательна");
            return false;
        }

        if (date.isBefore(MIN_DATE) || date.isAfter(MAX_DATE)) {
            addViolation(
                    context,
                    field,
                    fieldName + " должна быть от 2020-01-01 до 2035-12-31"
            );
            return false;
        }

        return true;
    }

    private void addViolation(
            ConstraintValidatorContext context,
            String field,
            String message
    ) {
        context.buildConstraintViolationWithTemplate(message)
                .addPropertyNode(field)
                .addConstraintViolation();
    }
}
