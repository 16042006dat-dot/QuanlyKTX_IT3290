package com.example.myweb.DTO;

import lombok.Data;

@Data
public class PhieuThuFilterDTO {
    private String trangThaiPhieuThu;
    private String studentMssv;
    private String studentName;
    private Integer maHoaDon;
    
    // Phân trang & sắp xếp
    private Integer page = 0;
    private Integer size = 10;
    private String sortBy = "maPhieu";
    private String sortDir = "asc";
}