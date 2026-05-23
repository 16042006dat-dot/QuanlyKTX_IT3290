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
    private Integer maPhong;
    private String tenPhong;
    private Integer sucChua;
    private Double giaPhong;
    private String tinhTrang;

    @OneToMany(mappedBy = "room", fetch = FetchType.LAZY)
    @JsonIgnoreProperties("room")
    private List<Student> students = new ArrayList<>();

    @OneToMany(mappedBy = "room", cascade = CascadeType.REMOVE)
    @JsonIgnoreProperties("room")
    private List<HopDong> hopDongs = new ArrayList<>();

    @ManyToOne
    @JoinColumn(name = "ma_toa")
    @JsonBackReference
    private ToaNha toaNha;

    @OneToMany(mappedBy = "room", cascade = CascadeType.ALL)
    private List<HoaDon> hoaDons = new ArrayList<>();

    @OneToMany(mappedBy = "room", cascade = CascadeType.ALL)
    private List<ThietBi> thietBis = new ArrayList<>();

    // Helper methods
    public void addStudent(Student student) {
        if (students == null) students = new ArrayList<>();
        if (students.size() >= sucChua) {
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