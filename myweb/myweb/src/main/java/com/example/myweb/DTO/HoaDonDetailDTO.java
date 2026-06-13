package com.example.myweb.DTO;

import lombok.Data;
import java.time.LocalDate;
import java.util.List;

@Data
public class HoaDonDetailDTO {
    private Integer invoiceId;
    private LocalDate issueDate;
    private String status;
    private Double waterUsage;
    private Double electricityUsage;
    private RoomSummaryDTO room;
    private List<PhieuThuSummaryDTO> receipts;
}
