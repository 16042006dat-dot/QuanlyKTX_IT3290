package com.example.myweb.DTO;

import lombok.Data;
import java.time.LocalDate;
import java.util.List;

@Data
public class ToaNhaDetailDTO {
    private Integer buildingId;
    private String buildingName;
    private Integer floorCount;
    private LocalDate startDate;
    private String managerName;
    private Integer managerId;
    private List<RoomSummaryDTO> rooms;
}
