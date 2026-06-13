package com.example.myweb.DTO;

import lombok.Data;
import java.time.LocalDateTime;

@Data
public class RaVaoDTO {
    private Integer recordId;
    private String type;
    private String personName;
    private String vehiclePlate;
    private String reason;
    private LocalDateTime recordTime;
    private Integer buildingId;
    private String buildingName;
    private Integer recordedById;
    private String recordedByName;
}
