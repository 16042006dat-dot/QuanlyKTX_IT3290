package com.example.myweb.DTO;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class RoomSummaryDTO {
    private Integer maPhong;
    private String tenPhong;
    private Integer sucChua;
    private Double giaPhong;
    private String tinhTrang;
    private Integer soLuongSinhVienHienTai;
}