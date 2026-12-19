package com.example.web1.student;

import com.fasterxml.jackson.databind.node.ObjectNode;
import com.example.web1.student.dto.StudentDto;
import io.swagger.v3.oas.annotations.Hidden;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.validation.BindException;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Tag(name = "Студенты")
@SecurityRequirement(name = "bearerAuth")
@RestController
@RequestMapping(StudentController.PATH)
public class StudentController {

    public static final String PATH = "/api/students";

    private final StudentService service;
    private final StudentMapper mapper;

    public StudentController(StudentService service, StudentMapper mapper) {
        this.service = service;
        this.mapper = mapper;
    }

    @Operation(summary = "Получить список студентов")
    @GetMapping
    public List<StudentDto> getStudents(
            @RequestParam(required = false) String fullName,
            @RequestParam(required = false) String group,
            @RequestParam(required = false) String isuId,
            @RequestParam(required = false) Integer dormitoryNumber,
            @RequestParam(required = false) Boolean livesInDormitory,
            @RequestParam(required = false) Boolean isForeign
    ) {
        StudentFilter filter = new StudentFilter(
                fullName,
                group,
                isuId,
                dormitoryNumber,
                livesInDormitory,
                isForeign
        );

        return findStudents(filter);
    }

    @Hidden
    @RequestMapping
    public List<StudentDto> queryStudents(
            HttpServletRequest request,
            @RequestBody StudentFilter filter
    ) {
        if (!"QUERY".equals(request.getMethod())) {
            throw new IllegalArgumentException("Unsupported request method");
        }

        return findStudents(filter);
    }

    private List<StudentDto> findStudents(StudentFilter filter) {
        return service.filterStudents(filter)
                .stream()
                .map(mapper::toDto)
                .toList();
    }

    @Operation(summary = "Получить студента по ИСУ")
    @GetMapping("/{isuId}")
    public StudentDto getStudent(@PathVariable String isuId) {
        Student student = service.getStudentByIsu(isuId);
        return mapper.toDto(student);
    }

    @Operation(summary = "Добавить студента")
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public StudentDto createStudent(@Valid @RequestBody StudentDto dto) {
        Student student = mapper.toEntity(dto);
        Student savedStudent = service.createStudent(student);
        return mapper.toDto(savedStudent);
    }

    @Operation(summary = "Частично изменить студента", description = "Передайте только поля, которые нужно изменить.")
    @PatchMapping("/{isuId}")
    public StudentDto updateStudent(
            @PathVariable String isuId,
            @RequestBody ObjectNode changes
    ) throws BindException {
        Student savedStudent = service.updateStudent(isuId, changes);
        return mapper.toDto(savedStudent);
    }

    @Operation(summary = "Удалить студента")
    @DeleteMapping("/{isuId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteStudent(@PathVariable String isuId) {
        service.deleteStudent(isuId);
    }
}
