package com.example.myweb.DTO;

import lombok.Data;
import java.time.LocalDate;

@Data
public class ThietBiCreateDTO {
    private String equipmentName;
    private LocalDate providedDate;
    private String status;
    private Integer roomId;
    private LocalDate nextMaintenanceDate;
}
