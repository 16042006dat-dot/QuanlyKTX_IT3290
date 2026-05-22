package com.example.myweb.Entity;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import java.util.ArrayList;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "phu_huynh")
public class PhuHuynh {

    @Id
    // ⭐ BỎ @GeneratedValue - user tự nhập mã
    private Integer maPh;

    private String fullName;
    private String diaChi;
    private String ngheNghiep;

    @OneToMany(mappedBy = "phuHuynh", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private List<Student> students = new ArrayList<>();

    @ElementCollection
    @CollectionTable(name = "phu_huynh_sdt", joinColumns = @JoinColumn(name = "ma_ph"))
    @Column(name = "sdt_ph")
    private List<String> soDienThoais = new ArrayList<>();

    public void addStudent(Student student) {
        students.add(student);
        student.setPhuHuynh(this);
    }

    public void removeStudent(Student student) {
        students.remove(student);
        student.setPhuHuynh(null);
    }
}