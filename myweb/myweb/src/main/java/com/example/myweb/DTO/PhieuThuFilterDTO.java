package com.example.myweb.DTO;

import lombok.Data;
import java.time.LocalDate;
@Data
public class PhieuThuFilterDTO {
    private String trangThaiPhieuThu;
    private String studentMssv;
    private String studentName;
    private Integer maHoaDon;
    private LocalDate ngayDong;
    private Integer maPhieu;
    // Phân trang & sắp xếp
    private Integer page = 0;
    private Integer size = 10;
    private String sortBy = "maPhieu";
    private String sortDir = "asc";
}