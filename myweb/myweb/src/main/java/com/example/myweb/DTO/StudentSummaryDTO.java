package com.example.myweb.DTO;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class StudentSummaryDTO {
    private String studentId;
    private String fullName;
    private String className;
    private Integer roomId;
    private String roomName;
    private Integer parentId;
    private String parentName;
}
