package com.example.myweb.DTO;

import lombok.Data;

@Data
public class StudentFilterDTO {
    private String searchName;
    private String searchMssv;
    private Integer maPhong;
    private Double minGia;
    private Double maxGia;
    private String trangThai;
    private Integer page = 0;
    private Integer size = 10;
    private String sortBy = "mssv";
    private String sortDir = "asc";
}