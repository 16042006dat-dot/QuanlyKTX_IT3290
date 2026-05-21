package com.example.myweb.DTO;

import lombok.Data;

@Data
public class ToaNhaFilterDTO {
    private String searchTenToa;
    private String nguoiQuanLy;
    
    private Integer page = 0;
    private Integer size = 10;
    private String sortBy = "maToa";
    private String sortDir = "asc";
}