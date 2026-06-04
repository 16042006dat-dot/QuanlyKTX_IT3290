package com.example.myweb.DTO;

import lombok.Data;
import java.time.LocalDate;

@Data
public class PhieuThuDetailDTO {
    private Integer receiptId;
    private Double amountDue;
    private String status;
    private LocalDate paymentDate;
    private StudentSummaryDTO student;
    private HoaDonSummaryDTO invoice;
}
