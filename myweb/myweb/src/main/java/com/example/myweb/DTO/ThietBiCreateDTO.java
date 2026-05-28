package com.example.myweb.DTO;

import lombok.Data;
import java.time.LocalDate;

@Data
public class ThietBiCreateDTO {
    private String tenTb;
    private LocalDate ngayTrangBi;
    private String tinhTrang;
    private Integer maPhong;
}
