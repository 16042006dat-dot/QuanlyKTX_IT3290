package com.example.myweb.DTO;

import lombok.Data;
import java.time.LocalDate;

@Data
public class PhieuThuSummaryDTO {
    private Integer receiptId;
    private Double amountDue;
    private String status;
    private LocalDate paymentDate;
    private String studentId;
    private String studentName;
    private Integer invoiceId;
}
