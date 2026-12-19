package com.example.web1.student.dto;

import com.example.web1.student.validation.ValidDormitoryDetails;
import jakarta.validation.constraints.*;

import java.time.LocalDate;

@ValidDormitoryDetails
public record StudentDto(
        @NotBlank(message = "ФИО обязательно")
        @Size(max = 60, message = "ФИО не должно быть длиннее 60 символов")
        @Pattern(
                regexp = "[A-Za-zА-Яа-яЁё]+( [A-Za-zА-Яа-яЁё]+)*",
                message = "ФИО должно состоять из букв, разделённых пробелами"
        )
        String fullName,

        @NotBlank(message = "Группа обязательна")
        @Pattern(
                regexp = "[A-Z][0-9]{4}",
                message = "Группа должна состоять из заглавной английской буквы и четырёх цифр"
        )
        String group,

        @NotBlank(message = "ИСУ обязателен")
        @Pattern(regexp = "[0-9]{6}", message = "ИСУ должен состоять ровно из 6 цифр")
        String isuId,

        @NotNull(message = "Нужно указать, живёт ли студент в общежитии")
        Boolean livesInDormitory,

        Integer dormitoryNumber,

        Integer roomNumber,
        LocalDate settlementStart,
        LocalDate settlementEnd,

        @NotNull(message = "Нужно указать, является ли студент иностранцем")
        Boolean isForeign,

        @Size(max = 500, message = "Заметки не должны быть длиннее 500 символов")
        String notes
) {
}
