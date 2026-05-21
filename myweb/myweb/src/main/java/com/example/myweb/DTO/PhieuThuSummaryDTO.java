package com.example.myweb.DTO;

import lombok.Data;
import java.time.LocalDate;

@Data
public class PhieuThuSummaryDTO {
    private Integer maPhieu;
    private Double soTienPhaiDong;
    private String trangThaiPhieuThu;
    private LocalDate ngayDong;
    private String studentMssv;
    private String studentName;
    private Integer maHoaDon;
}