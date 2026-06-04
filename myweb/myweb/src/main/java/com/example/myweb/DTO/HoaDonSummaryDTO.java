package com.example.myweb.DTO;

import lombok.Data;
import java.time.LocalDate;

@Data
public class HoaDonSummaryDTO {
    private Integer invoiceId;
    private LocalDate issueDate;
    private String status;
    private Double waterUsage;
    private Double electricityUsage;
    private Double totalAmount;
    private Integer roomId;
    private String roomName;
    private Integer receiptCount;
}
