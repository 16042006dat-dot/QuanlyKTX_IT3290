package com.example.myweb.DTO;

import lombok.Data;
import java.time.LocalDate;

@Data
public class ToaNhaSummaryDTO {
    private Integer buildingId;
    private String buildingName;
    private Integer floorCount;
    private LocalDate startDate;
    private String managerName;
    private Integer roomCount;
}
