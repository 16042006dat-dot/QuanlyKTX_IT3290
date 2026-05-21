package com.example.myweb.DTO;

import lombok.Data;

@Data
public class RoomFilterDTO {
    private String searchTenPhong;
    private Integer searchMaPhong;
    private Double minGia;
    private Double maxGia;
    private String tinhTrang;
    private Integer page = 0;
    private Integer size = 10;
    private String sortBy = "maPhong";
    private String sortDir = "asc";
}