package com.example.myweb.DTO;

import lombok.Data;
import java.time.LocalDate;

@Data
public class HoaDonSummaryDTO {
    private Integer maHoaDon;
    private LocalDate ngayLap;
    private String trangThaiHoaDon;
    private Double soNuoc;
    private Double soDien;
    private Double tongTien;  // tính từ phiếu thu
    private Integer maPhong;
    private String tenPhong;
    private Integer soLuongPhieuThu;
}