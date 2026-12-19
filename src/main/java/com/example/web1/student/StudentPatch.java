package com.example.web1.student;

import com.example.web1.student.dto.StudentDto;
import com.fasterxml.jackson.databind.DeserializationFeature;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ObjectNode;
import jakarta.validation.Validator;
import org.springframework.stereotype.Component;
import org.springframework.validation.BeanPropertyBindingResult;
import org.springframework.validation.BindException;
import org.springframework.validation.beanvalidation.SpringValidatorAdapter;

import java.io.IOException;

@Component
class StudentPatch {
    private final ObjectMapper objectMapper;
    private final SpringValidatorAdapter validator;

    StudentPatch(ObjectMapper objectMapper, Validator validator) {
        this.objectMapper = objectMapper;
        this.validator = new SpringValidatorAdapter(validator);
    }

    StudentDto apply(StudentDto current, ObjectNode changes) throws BindException {
        ObjectNode merged = objectMapper.valueToTree(current);
        changes.fieldNames().forEachRemaining(field -> {
            if (!merged.has(field)) {
                throw new IllegalArgumentException("Неизвестное поле: " + field);
            }
            merged.set(field, changes.get(field));
        });

        StudentDto updated = readStudent(merged);
        var errors = new BeanPropertyBindingResult(updated, "student");
        validator.validate(updated, errors);
        if (errors.hasErrors()) {
            throw new BindException(errors);
        }
        return updated;
    }

    private StudentDto readStudent(JsonNode merged) {
        try {
            return objectMapper.readerFor(StudentDto.class)
                    .without(DeserializationFeature.ACCEPT_FLOAT_AS_INT)
                    .readValue(merged);
        } catch (IOException exception) {
            throw new IllegalArgumentException("Проверьте типы полей и формат дат.", exception);
        }
    }
}
