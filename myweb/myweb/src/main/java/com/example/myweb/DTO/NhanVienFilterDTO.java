package com.example.myweb.DTO;

import lombok.Data;

@Data
public class NhanVienFilterDTO {
    private String searchMaNv;
    private String searchTen;
    private String chucVu;
    private Integer maNguoiPhuTrach;
    
    private Integer page = 0;
    private Integer size = 10;
    private String sortBy = "maNv";
    private String sortDir = "asc";
}