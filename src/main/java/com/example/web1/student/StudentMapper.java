package com.example.web1.student;

import com.example.web1.student.dto.StudentDto;
import org.springframework.stereotype.Component;

@Component
public class StudentMapper {

    public Student toEntity(StudentDto dto) {
        Student student = new Student(
                dto.fullName(),
                dto.group(),
                dto.isuId(),
                dto.isForeign(),
                dto.livesInDormitory()
        );

        student.setNotes(dto.notes() == null ? "" : dto.notes());

        if (dto.livesInDormitory()) {
            student.setDormitoryNumber(dto.dormitoryNumber());
            student.setRoomNumber(dto.roomNumber());
            student.setSettlementStart(dto.settlementStart());
            student.setSettlementEnd(dto.settlementEnd());
        }

        return student;
    }

    public StudentDto toDto(Student student) {
        boolean livesInDormitory = student.isLivesInDormitory();

        return new StudentDto(
                student.getFullName(),
                student.getGroup(),
                student.getIsuId(),
                livesInDormitory,
                livesInDormitory ? student.getDormitoryNumber() : null,
                livesInDormitory ? student.getRoomNumber() : null,
                livesInDormitory ? student.getSettlementStart() : null,
                livesInDormitory ? student.getSettlementEnd() : null,
                student.isForeign(),
                student.getNotes() == null ? "" : student.getNotes()
        );
    }
}
