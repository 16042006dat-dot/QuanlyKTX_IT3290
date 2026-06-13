package com.example.myweb.DTO;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class RoomSummaryDTO {
    private Integer roomId;
    private String roomName;
    private Integer capacity;
    private Double price;
    private String status;
    private Integer currentStudentCount;
}
