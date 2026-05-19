package com.example.myweb.Entity;

import jakarta.persistence.*;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import java.util.ArrayList;
import java.util.List;

@Entity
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

    // Thêm vào class Room
    @ManyToOne
    @JoinColumn(name = "ma_toa")
    private ToaNha toaNha;

    @OneToMany(mappedBy = "room", cascade = CascadeType.ALL)
    private List<HoaDon> hoaDons = new ArrayList<>();

    @OneToMany(mappedBy = "room", cascade = CascadeType.ALL)
    private List<ThietBi> thietBis = new ArrayList<>();
    
    // ================= HELPER =================
    public void addStudent(Student student) {

        if (students == null) students = new ArrayList<>();

        if (students.size() >= sucChua) {
            throw new RuntimeException("Phòng đã đầy");
        }

        if (!students.contains(student)) {
            students.add(student);
        }

        student.setRoom(this); // gọi 1 chiều là đủ
    }

    public void removeStudent(Student student) {

        if (students != null) {
            students.remove(student);
        }

        student.setRoom(null);
    }

    // GETTER SETTER
    public Integer getMaPhong() { return maPhong; }
    public void setMaPhong(Integer maPhong) { this.maPhong = maPhong; }

    public Integer getSucChua() { return sucChua; }

    public List<Student> getStudents() { return students; }
    public void setStudents(List<Student> students) { this.students = students; }

    public String getTenPhong() {
        return tenPhong;
    }

    public void setTenPhong(String tenPhong) {
        this.tenPhong = tenPhong;
    }

    public void setSucChua(Integer sucChua) {
        this.sucChua = sucChua;
    }

    public Double getGiaPhong() {
        return giaPhong;
    }

    public void setGiaPhong(Double giaPhong) {
        this.giaPhong = giaPhong;
    }

    public String getTinhTrang() {
        return tinhTrang;
    }

    public void setTinhTrang(String tinhTrang) {
        this.tinhTrang = tinhTrang;
    }

    public List<HopDong> getHopDongs() {
        return hopDongs;
    }

    public void setHopDongs(List<HopDong> hopDongs) {
        this.hopDongs = hopDongs;
    }
    
}