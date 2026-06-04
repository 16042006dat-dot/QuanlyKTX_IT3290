package com.example.myweb.DTO;

import lombok.Data;
import java.time.LocalDate;

@Data
public class HoaDonFilterDTO {
    private String status;
    private Integer roomId;
    private Integer invoiceId;
    private LocalDate fromDate;
    private LocalDate toDate;

    private Integer page = 0;
    private Integer size = 10;
    private String sortBy = "invoiceId";
    private String sortDir = "asc";
}
