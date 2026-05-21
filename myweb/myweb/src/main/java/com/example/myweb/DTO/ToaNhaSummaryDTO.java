package com.example.myweb.DTO;

import lombok.Data;
import java.time.LocalDate;

@Data
public class ToaNhaSummaryDTO {
    private Integer maToa;
    private String tenToa;
    private Integer soTang;
    private LocalDate ngayBD;
    private String nguoiQuanLy;
    private Integer soPhong;
}