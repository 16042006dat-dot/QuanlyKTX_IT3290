package com.example.myweb.Entity;

import jakarta.persistence.*;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import java.time.LocalDate;

@Entity
@Table(name = "hop_dong")
public class HopDong {

    @Id
    private int maHopDong;

    private LocalDate ngayBatDau;
    private LocalDate ngayKetThuc;
    private Double tienCoc;
    private String trangThai;

    @ManyToOne
    @JoinColumn(name = "mssv")
    @JsonIgnoreProperties({"room", "hopDongs"})
    private Student student;

    @ManyToOne
    @JoinColumn(name = "ma_phong")
    @JsonIgnoreProperties({"students", "hopDongs"})
    private Room room;

    // Getters and Setters
    public int getMaHopDong() { return maHopDong; }
    public void setMaHopDong(int maHopDong) { this.maHopDong = maHopDong; }
    public LocalDate getNgayBatDau() { return ngayBatDau; }
    public void setNgayBatDau(LocalDate ngayBatDau) { this.ngayBatDau = ngayBatDau; }
    public LocalDate getNgayKetThuc() { return ngayKetThuc; }
    public void setNgayKetThuc(LocalDate ngayKetThuc) { this.ngayKetThuc = ngayKetThuc; }
    public Double getTienCoc() { return tienCoc; }
    public void setTienCoc(Double tienCoc) { this.tienCoc = tienCoc; }
    public String getTrangThai() { return trangThai; }
    public void setTrangThai(String trangThai) { this.trangThai = trangThai; }
    public Student getStudent() { return student; }
    public void setStudent(Student student) { this.student = student; }
    public Room getRoom() { return room; }
    public void setRoom(Room room) { this.room = room; }
}