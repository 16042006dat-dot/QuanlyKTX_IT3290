package com.example.myweb.DTO;

import lombok.Data;
import java.time.LocalDate;

@Data
public class PhieuThuDetailDTO {
    private Integer maPhieu;
    private Double soTienPhaiDong;
    private String trangThaiPhieuThu;
    private LocalDate ngayDong;
    private StudentSummaryDTO student;
    private HoaDonSummaryDTO hoaDon;
}