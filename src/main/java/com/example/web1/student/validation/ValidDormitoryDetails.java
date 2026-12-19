package com.example.web1.student.validation;

import jakarta.validation.Constraint;
import jakarta.validation.Payload;

import java.lang.annotation.*;

@Documented
@Constraint(validatedBy = DormitoryDetailsValidator.class)
@Target(ElementType.TYPE)
@Retention(RetentionPolicy.RUNTIME)
public @interface ValidDormitoryDetails {

    String message() default "Некорректные данные о проживании в общежитии";

    Class<?>[] groups() default {};

    Class<? extends Payload>[] payload() default {};
}

/* объявление аннотации @ValidDormitoryDetails, 
которая ссылается на валидатор DormitoryDetailsValidator */
