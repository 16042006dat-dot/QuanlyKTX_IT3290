package com.example.myweb.DTO;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import java.time.LocalDate;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class HopDongSummaryDTO {
    private Integer contractId;
    private LocalDate startDate;
    private LocalDate endDate;
    private String status;
    private String studentName;
    private String studentId;
    private Integer roomId;
    private Double deposit;
}
