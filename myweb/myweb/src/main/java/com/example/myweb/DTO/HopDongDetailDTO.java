package com.example.myweb.DTO;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import java.time.LocalDate;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class HopDongDetailDTO {
    private Integer maHopDong;
    private LocalDate ngayBatDau;
    private LocalDate ngayKetThuc;
    private Double tienCoc;
    private String trangThai;
    private StudentSummaryDTO student;
    private RoomSummaryDTO room;
}