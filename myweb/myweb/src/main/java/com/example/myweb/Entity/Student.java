package com.example.myweb.Entity;

import jakarta.persistence.*;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "student")
public class Student {

    @Id
    @Column(name = "student_id")
    private String studentId;

    @Column(name = "full_name")
    private String fullName;

    @Column(name = "class_name")
    private String className;

    @Column(name = "birth_date")
    private LocalDate birthDate;

    @Column(name = "gender")
    private String gender;

    @Column(name = "address", length = 500)
    private String address;

    @Column(name = "phone")
    private String phone;

    @Column(name = "email")
    private String email;

    @ManyToOne
    @JoinColumn(name = "room_id")
    @JsonIgnoreProperties("students")
    private Room room;

    @OneToMany(mappedBy = "student", cascade = CascadeType.REMOVE)
    @JsonIgnoreProperties("student")
    private List<HopDong> contracts = new ArrayList<>();

    @OneToOne(mappedBy = "student", cascade = CascadeType.REMOVE)
    @JsonIgnoreProperties("student")
    private Account account;

    @OneToMany(mappedBy = "student", cascade = CascadeType.ALL)
    private List<PhieuThu> receipts = new ArrayList<>();

    @ElementCollection
    @CollectionTable(name = "student_phone", joinColumns = @JoinColumn(name = "student_id"))
    @Column(name = "phone")
    private List<String> phoneNumbers = new ArrayList<>();

    @ManyToOne
    @JoinColumn(name = "parent_id")
    @JsonIgnoreProperties("students")
    private PhuHuynh parent;

    // Helper method đồng bộ 2 chiều với Room
    public void setRoom(Room newRoom) {
        if (this.room != null) {
            this.room.getStudents().remove(this);
        }
        this.room = newRoom;
        if (newRoom != null && !newRoom.getStudents().contains(this)) {
            newRoom.getStudents().add(this);
        }
    }
}
