package com.example.myweb.DTO;

import lombok.Data;

@Data
public class PhuHuynhSummaryDTO {
    private Integer maPh;
    private String fullName;
    private String diaChi;
    private String ngheNghiep;
    private Integer soCon;  // ⭐ Số lượng sinh viên là con
    private String danhSachCon;  // ⭐ Tên các con (ví dụ: "Nguyễn Văn A, Trần Thị B")
}