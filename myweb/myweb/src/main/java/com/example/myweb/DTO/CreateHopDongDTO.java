package com.example.myweb.DTO;

import jakarta.validation.constraints.*;
import java.time.LocalDate;

public class CreateHopDongDTO {

    @NotNull(message = "Mã hợp đồng không được để trống")
    private Integer maHopDong;

    @NotNull(message = "Ngày bắt đầu không được để trống")
    private LocalDate ngayBatDau;

    @NotNull(message = "Ngày kết thúc không được để trống")
    private LocalDate ngayKetThuc;

    @PositiveOrZero(message = "Tiền cọc phải >= 0")
    private Double tienCoc;

    @NotBlank(message = "Trạng thái không được để trống")
    private String trangThai;

    @NotBlank(message = "MSSV không được để trống")
    private String studentMssv;

    @NotNull(message = "Mã phòng không được để trống")
    private Integer roomMaPhong;

    // Getters and Setters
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

    public String getStudentMssv() { return studentMssv; }
    public void setStudentMssv(String studentMssv) { this.studentMssv = studentMssv; }

    public Integer getRoomMaPhong() { return roomMaPhong; }
    public void setRoomMaPhong(Integer roomMaPhong) { this.roomMaPhong = roomMaPhong; }
}