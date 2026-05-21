package com.example.myweb.DTO;

import lombok.Data;
import java.time.LocalDate;


@Data
public class HoaDonFilterDTO {
    private String trangThaiHoaDon;
    private Integer maPhong;
    private Integer maHoaDon;
    private LocalDate tuNgay;
    private LocalDate denNgay;
    
    // Phân trang & sắp xếp
    private Integer page = 0;
    private Integer size = 10;
    private String sortBy = "maHoaDon";
    private String sortDir = "asc";
}