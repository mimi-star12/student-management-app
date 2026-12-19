package com.example.web1.student;

import java.util.Locale;
import java.util.Objects;

public record StudentFilter(
        String fullName,
        String group,
        String isuId,
        Integer dormitoryNumber,
        Boolean livesInDormitory,
        Boolean isForeign
) {

    public boolean matches(Student student) {
        return containsIgnoreCase(student.getFullName(), fullName)
                && startsWithIgnoreCase(student.getGroup(), group)
                && startsWith(student.getIsuId(), isuId)
                && (dormitoryNumber == null
                    || Objects.equals(student.getDormitoryNumber(), dormitoryNumber))
                && (livesInDormitory == null
                    || student.isLivesInDormitory() == livesInDormitory)
                && (isForeign == null
                    || student.isForeign() == isForeign);
    }

    private boolean containsIgnoreCase(String value, String filter) {
        return isEmpty(filter)
                || value.toLowerCase(Locale.ROOT).contains(filter.toLowerCase(Locale.ROOT));
    }

    private boolean startsWithIgnoreCase(String value, String filter) {
        return isEmpty(filter)
                || value.toLowerCase(Locale.ROOT).startsWith(filter.toLowerCase(Locale.ROOT));
    }

    private boolean startsWith(String value, String filter) {
        return isEmpty(filter) || value.startsWith(filter);
    }

    private boolean isEmpty(String value) {
        return value == null || value.isBlank();
    }
}
