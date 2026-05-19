package com.example.myweb.DTO;

import lombok.Data;
import java.time.LocalDate;
import java.util.List;

@Data
public class HoaDonDetailDTO {
    private Integer maHoaDon;
    private LocalDate ngayLap;
    private String trangThaiHoaDon;
    private Double soNuoc;
    private Double soDien;
    private RoomSummaryDTO room;
    private List<PhieuThuSummaryDTO> phieuThus;
}