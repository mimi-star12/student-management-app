package com.example.web1.student;

import com.fasterxml.jackson.databind.node.ObjectNode;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.validation.BindException;

import java.util.List;

@Service
public class StudentService {

    private final StudentRepository repository;
    private final StudentMapper mapper;
    private final StudentPatch studentPatch;

    public StudentService(StudentRepository studentRepository, StudentMapper mapper, StudentPatch studentPatch) {
        this.repository = studentRepository;
        this.mapper = mapper;
        this.studentPatch = studentPatch;
    }

    @Transactional
    public Student createStudent(Student student) {
        ensureIsuAvailable(student.getIsuId());
        return repository.save(student);
    }

    @Transactional(readOnly = true)
    public List<Student> getStudents() {
        List<Student> students = repository.findAll();
        return students;
    }

    @Transactional(readOnly = true)
    public List<Student> filterStudents(StudentFilter filter) {
        return repository.findAll()
                .stream()
                .filter(filter::matches)
                .toList();
    }

    @Transactional(readOnly = true)
    public Student getStudentByIsu(String isuId) {
        return repository.findByIsuId(isuId).orElseThrow(StudentService::studentNotFound);
    }

    @Transactional
    public Student updateStudent(String isuId, ObjectNode changes) throws BindException {
        Student student = repository.findForUpdateByIsuId(isuId).orElseThrow(StudentService::studentNotFound);
        if (changes.isEmpty()) {
            return student;
        }

        Student updatedStudent = mapper.toEntity(studentPatch.apply(mapper.toDto(student), changes));
        String newIsuId = updatedStudent.getIsuId();
        if (!student.getIsuId().equals(newIsuId)) {
            ensureIsuAvailable(newIsuId);
        }

        updatedStudent.setId(student.getId());

        return repository.save(updatedStudent);
    }

    @Transactional
    public void deleteStudent(String isuId) {
        repository.delete(getStudentByIsu(isuId));
    }

    private static StudentException studentNotFound() {
        return new StudentException(StudentException.Code.STUDENT_NOT_FOUND, "Студент не найден.");
    }

    private void ensureIsuAvailable(String isuId) {
        if (repository.existsByIsuId(isuId)) {
            throw new StudentException(StudentException.Code.DUPLICATE_ISU, "Студент с таким ИСУ уже существует.");
        }
    }
}
