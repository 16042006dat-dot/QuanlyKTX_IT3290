package com.example.myweb.DTO;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import java.time.LocalDate;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class HopDongSummaryDTO {
    private Integer maHopDong;
    private LocalDate ngayBatDau;
    private LocalDate ngayKetThuc;
    private String trangThai;
    private String studentName;
    private String studentMssv;
    private Integer roomMaPhong;
    private Double tienCoc;
}