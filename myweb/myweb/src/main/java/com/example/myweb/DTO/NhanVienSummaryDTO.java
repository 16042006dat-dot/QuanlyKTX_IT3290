package com.example.myweb.DTO;

import lombok.Data;

@Data
public class NhanVienSummaryDTO {
    private Integer maNv;
    private String fullName;
    private String chucVu;
    private String nguoiPhuTrachName;  // Tên người quản lý
    private Integer soNhanVienCapDuoi;
    private Integer soToaNhaQuanLy;
}