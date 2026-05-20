package com.example.myweb.DTO;

import lombok.Data;
import java.time.LocalDate;
import java.util.List;

@Data
public class ToaNhaDetailDTO {
    private Integer maToa;
    private String tenToa;
    private Integer soTang;
    private LocalDate ngayBD;
    private NhanVienSummaryDTO quanLy;
    private List<RoomSummaryDTO> rooms;
}