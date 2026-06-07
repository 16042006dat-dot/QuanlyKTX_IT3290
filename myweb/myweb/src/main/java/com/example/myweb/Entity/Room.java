package com.example.myweb.Entity;

import jakarta.persistence.*;

import com.fasterxml.jackson.annotation.JsonBackReference;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import java.util.ArrayList;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "room")
public class Room {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "room_id")
    private Integer roomId;

    @Column(name = "room_name")
    private String roomName;

    @Column(name = "capacity")
    private Integer capacity;

    @Column(name = "price")
    private Double price;

    @Column(name = "status")
    private String status;

    @OneToMany(mappedBy = "room", fetch = FetchType.LAZY)
    @JsonIgnoreProperties("room")
    private List<Student> students = new ArrayList<>();

    @OneToMany(mappedBy = "room", cascade = CascadeType.REMOVE)
    @JsonIgnoreProperties("room")
    private List<HopDong> contracts = new ArrayList<>();

    @ManyToOne
    @JoinColumn(name = "building_id")
    @JsonBackReference
    private ToaNha building;

    @OneToMany(mappedBy = "room", cascade = CascadeType.ALL)
    private List<HoaDon> invoices = new ArrayList<>();

    @OneToMany(mappedBy = "room", cascade = CascadeType.ALL)
    private List<ThietBi> equipments = new ArrayList<>();

    // Helper methods
    public void addStudent(Student student) {
        if (students == null) students = new ArrayList<>();
        if (students.size() >= capacity) {
            throw new RuntimeException("Phòng đã đầy");
        }
        if (!students.contains(student)) {
            students.add(student);
        }
        student.setRoom(this);
    }

    public void removeStudent(Student student) {
        if (students != null) {
            students.remove(student);
        }
        student.setRoom(null);
    }
}
