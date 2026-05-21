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
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer maPh;

    private String fullName;  // ⭐ GỘP HỌ TÊN: "Nguyễn Văn A"
    private String diaChi;
    private String ngheNghiep;

    // ⭐ 1 phụ huynh có nhiều con (nhiều sinh viên)
    @OneToMany(mappedBy = "phuHuynh", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private List<Student> students = new ArrayList<>();

    @ElementCollection
    @CollectionTable(name = "phu_huynh_sdt", joinColumns = @JoinColumn(name = "ma_ph"))
    @Column(name = "sdt_ph")
    private List<String> soDienThoais = new ArrayList<>();

    // Helper method
    public void addStudent(Student student) {
        students.add(student);
        student.setPhuHuynh(this);
    }

    public void removeStudent(Student student) {
        students.remove(student);
        student.setPhuHuynh(null);
    }
}