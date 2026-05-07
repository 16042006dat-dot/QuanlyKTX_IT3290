package com.example.myweb.DTO;

import java.time.LocalDate;

public class HopDongDetailDTO {
    private Integer maHopDong;
    private LocalDate ngayBatDau;
    private LocalDate ngayKetThuc;
    private Double tienCoc;
    private String trangThai;
    private StudentSummaryDTO student;  // thông tin tóm tắt của sinh viên
    private RoomSummaryDTO room;        // thông tin tóm tắt của phòng

    // getters/setters
    public Integer getMaHopDong() { return maHopDong; }
    public void setMaHopDong(Integer maHopDong) { this.maHopDong = maHopDong; }

    public LocalDate getNgayBatDau() { return ngayBatDau; }
    public void setNgayBatDau(LocalDate ngayBatDau) { this.ngayBatDau = ngayBatDau; }

    public LocalDate getNgayKetThuc() { return ngayKetThuc; }
    public void setNgayKetThuc(LocalDate ngayKetThuc) { this.ngayKetThuc = ngayKetThuc; }

    public Double getTienCoc() { return tienCoc; }
    public void setTienCoc(Double tienCoc) { this.tienCoc = tienCoc; }

    public String getTrangThai() { return trangThai; }
    public void setTrangThai(String trangThai) { this.trangThai = trangThai; }

    public StudentSummaryDTO getStudent() { return student; }
    public void setStudent(StudentSummaryDTO student) { this.student = student; }

    public RoomSummaryDTO getRoom() { return room; }
    public void setRoom(RoomSummaryDTO room) { this.room = room; }
}