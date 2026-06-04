package com.example.myweb.DTO;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import java.time.LocalDate;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class HopDongDetailDTO {
    private Integer contractId;
    private LocalDate startDate;
    private LocalDate endDate;
    private Double deposit;
    private String status;
    private StudentSummaryDTO student;
    private RoomSummaryDTO room;
}
