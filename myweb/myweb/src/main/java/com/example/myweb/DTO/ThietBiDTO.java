package com.example.myweb.DTO;

import lombok.Data;
import java.time.LocalDate;

@Data
public class ThietBiDTO {
    private Integer maTb;
    private String tenTb;
    private LocalDate ngayTrangBi;
    private String tinhTrang;
    private Integer maPhong;
    private String tenPhong;
}
