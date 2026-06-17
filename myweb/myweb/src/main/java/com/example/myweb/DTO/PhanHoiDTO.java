package com.example.myweb.DTO;

import lombok.Data;
import java.time.LocalDateTime;

@Data
public class PhanHoiDTO {

    private Integer feedbackId;
    private String studentId;
    private String studentName;
    private String category;
    private String content;
    private String status;
    private LocalDateTime createdAt;
    private Integer assignedStaffId;
    private String assignedStaffName;
    private Double materialCost;
    private String repairNote;
}
