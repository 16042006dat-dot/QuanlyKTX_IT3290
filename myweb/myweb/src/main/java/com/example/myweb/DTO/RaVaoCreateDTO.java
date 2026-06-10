package com.example.myweb.DTO;

import lombok.Data;

@Data
public class RaVaoCreateDTO {
    private String type;
    private String personName;
    private String vehiclePlate;
    private String reason;
    private Integer buildingId;
}
