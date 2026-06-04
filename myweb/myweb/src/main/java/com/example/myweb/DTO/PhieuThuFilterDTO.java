package com.example.myweb.DTO;

import lombok.Data;
import java.time.LocalDate;

@Data
public class PhieuThuFilterDTO {
    private String status;
    private String studentId;
    private String studentName;
    private Integer invoiceId;
    private LocalDate paymentDate;
    private Integer receiptId;

    private Integer page = 0;
    private Integer size = 10;
    private String sortBy = "receiptId";
    private String sortDir = "asc";
}
