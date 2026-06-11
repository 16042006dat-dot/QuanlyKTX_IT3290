package com.example.myweb.DTO;

import lombok.Data;

@Data
public class NhanVienSummaryDTO {
    private Integer staffId;
    private String fullName;
    private String position;
    private String supervisorName;
    private Integer subordinateCount;
    private Integer managedBuildingCount;
    private String accountUsername;
    private Boolean accountActive;
}
