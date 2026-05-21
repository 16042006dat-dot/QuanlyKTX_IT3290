package com.example.myweb.DTO;

import lombok.Data;

@Data
public class HopDongFilterDTO {
    private Integer searchMaHopDong;
    private String searchStudentName;
    private String searchStudentMssv;
    private Integer searchRoomMaPhong;
    private String trangThai;
    private Integer page = 0;
    private Integer size = 10;
    private String sortBy = "maHopDong";
    private String sortDir = "asc";
}