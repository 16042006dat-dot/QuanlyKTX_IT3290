package com.example.myweb.DTO;

import lombok.Data;

@Data
public class NhanVienFilterDTO {
    private Integer searchStaffId;
    private String searchName;
    private String position;
    private Integer page = 0;
    private Integer size = 10;
    private String sortBy = "staffId";
    private String sortDir = "asc";
}
