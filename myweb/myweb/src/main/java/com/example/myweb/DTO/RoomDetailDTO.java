package com.example.myweb.DTO;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class RoomDetailDTO {
    private Integer roomId;
    private String roomName;
    private Integer capacity;
    private Double price;
    private String status;
    private List<StudentSummaryDTO> students;
}
