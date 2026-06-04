package com.example.myweb.DTO;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import java.time.LocalDate;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class StudentDetailDTO {
    private String studentId;
    private String fullName;
    private String className;
    private LocalDate birthDate;
    private String gender;
    private String address;
    private String phone;
    private String email;
    private Integer roomId;
    private String roomName;
    private String roomStatus;
}
