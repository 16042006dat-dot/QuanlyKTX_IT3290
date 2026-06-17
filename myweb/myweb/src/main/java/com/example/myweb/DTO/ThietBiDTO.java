package com.example.myweb.DTO;

import lombok.Data;
import java.time.LocalDate;

@Data
public class ThietBiDTO {
    private Integer equipmentId;
    private String equipmentName;
    private LocalDate providedDate;
    private String status;
    private Integer roomId;
    private String roomName;
    private LocalDate nextMaintenanceDate;
}
