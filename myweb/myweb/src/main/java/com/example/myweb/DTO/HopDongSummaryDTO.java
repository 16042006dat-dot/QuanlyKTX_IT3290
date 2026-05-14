package com.example.myweb.DTO;

import java.time.LocalDate;

public class HopDongSummaryDTO {
    private Integer maHopDong;
    private LocalDate ngayBatDau;
    private LocalDate ngayKetThuc;
    private String trangThai;
    private String studentName;
    private String studentMssv;
    private String roomTenPhong;

    // constructor, getters, setters
    public HopDongSummaryDTO() {}

    public Integer getMaHopDong() { return maHopDong; }
    public void setMaHopDong(Integer maHopDong) { this.maHopDong = maHopDong; }

    public LocalDate getNgayBatDau() { return ngayBatDau; }
    public void setNgayBatDau(LocalDate ngayBatDau) { this.ngayBatDau = ngayBatDau; }

    public LocalDate getNgayKetThuc() { return ngayKetThuc; }
    public void setNgayKetThuc(LocalDate ngayKetThuc) { this.ngayKetThuc = ngayKetThuc; }

    public String getTrangThai() { return trangThai; }
    public void setTrangThai(String trangThai) { this.trangThai = trangThai; }

    public String getStudentName() { return studentName; }
    public void setStudentName(String studentName) { this.studentName = studentName; }

    public String getStudentMssv() { return studentMssv; }
    public void setStudentMssv(String studentMssv) { this.studentMssv = studentMssv; }

    public String getRoomTenPhong() { return roomTenPhong; }
    public void setRoomTenPhong(String roomTenPhong) { this.roomTenPhong = roomTenPhong; }
}