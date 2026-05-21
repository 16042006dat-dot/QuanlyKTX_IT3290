package com.example.myweb.DTO;

import lombok.Data;

@Data
public class PhuHuynhFilterDTO {
    private String searchFullName;
    private String studentMssv;
    private String studentName;
    
    private Integer page = 0;
    private Integer size = 10;
    private String sortBy = "maPh";
    private String sortDir = "asc";
}