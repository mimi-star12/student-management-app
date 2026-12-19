package com.example.web1.student;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;

import java.time.LocalDate;

@Entity
@Table(name = "students")
public class Student {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank(message = "ФИО обязательно")
    @Pattern(
            regexp = "[A-Za-zА-Яа-яЁё]+( [A-Za-zА-Яа-яЁё]+)*",
            message = "ФИО должно состоять из букв, разделённых пробелами"
    )
    @Column(nullable = false)
    private String fullName;

    @NotBlank
    @Pattern(
            regexp = "[A-Z][0-9]{4}",
            message = "Группа должна состоять из заглавной английской буквы и четырёх цифр"
    )
    @Column(name = "group_name", nullable = false)
    private String group;

    @NotBlank
    @Pattern(
            regexp = "[0-9]{6}",
            message = "ИСУ должен состоять ровно из 6 цифр"
    )
    @Column(nullable = false, unique = true)
    private String isuId;

    @Column(nullable = false)
    private boolean isForeign;

    @Column(nullable = false)
    private boolean livesInDormitory;

    @Size(max = 500, message = "Заметки не могут превышать 500 символов")
    @Column(length = 500)
    private String notes;

    @Positive(message = "Номер общежития должен быть положительным числом")
    private Integer dormitoryNumber;

    @Positive(message = "Номер комнаты должен быть положительным числом")
    private Integer roomNumber;

    @Column()
    private LocalDate settlementStart;

    @Column()
    private LocalDate settlementEnd;

    protected Student() {
    }

    public Student(String name, String group, String isuId, boolean isForeign, boolean livesInDormitory) {
        this.fullName = name;
        this.group = group;
        this.isuId = isuId;
        this.isForeign = isForeign;
        this.livesInDormitory = livesInDormitory;
    }

    public Student(String name, String group, String isuId, boolean isForeign, boolean livesInDormitory, String notes) {
        this.fullName = name;
        this.group = group;
        this.isuId = isuId;
        this.isForeign = isForeign;
        this.livesInDormitory = livesInDormitory;
        this.notes = notes;
    }

    public Student(String name, String group, String isuId, boolean isForeign, boolean livesInDormitory, String notes, Integer dormitoryNumber, Integer roomNumber, LocalDate settlementStart, LocalDate settlementEnd) {
        this.fullName = name;
        this.group = group;
        this.isuId = isuId;
        this.isForeign = isForeign;
        this.livesInDormitory = livesInDormitory;
        this.notes = notes;
        this.dormitoryNumber = dormitoryNumber;
        this.roomNumber = roomNumber;
        this.settlementStart = settlementStart;
        this.settlementEnd = settlementEnd;
    }

    public Long getId() {
        return id;
    }

    public String getFullName() {
        return fullName;
    }

    public String getGroup() {
        return group;
    }

    public String getIsuId() {
        return isuId;
    }

    public boolean isForeign() {
        return isForeign;
    }

    public boolean isLivesInDormitory() {
        return livesInDormitory;
    }

    public String getNotes() {
        return notes;
    }

    public Integer getDormitoryNumber() {
        return dormitoryNumber;
    }

    public Integer getRoomNumber() {
        return roomNumber;
    }

    public LocalDate getSettlementStart() {
        return settlementStart;
    }

    public LocalDate getSettlementEnd() {
        return settlementEnd;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public void setFullName(String fullName) {
        this.fullName = fullName;
    }

    public void setGroup(String group) {
        this.group = group;
    }

    public void setIsuId(String isuId) {
        this.isuId = isuId;
    }

    public void setForeign(boolean foreign) {
        isForeign = foreign;
    }

    public void setLivesInDormitory(boolean livesInDormitory) {
        this.livesInDormitory = livesInDormitory;
    }

    public void setNotes(String notes) {
        this.notes = notes;
    }

    public void setDormitoryNumber(Integer dormitoryNumber) {
        this.dormitoryNumber = dormitoryNumber;
    }

    public void setRoomNumber(Integer roomNumber) {
        this.roomNumber = roomNumber;
    }

    public void setSettlementStart(LocalDate settlementStart) {
        this.settlementStart = settlementStart;
    }

    public void setSettlementEnd(LocalDate settlementEnd) {
        this.settlementEnd = settlementEnd;
    }
}
