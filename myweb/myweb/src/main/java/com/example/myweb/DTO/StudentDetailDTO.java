package com.example.myweb.DTO;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import java.time.LocalDate;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class StudentDetailDTO {
    private String mssv;
    private String name;
    private String className;
    private LocalDate userDate;
    private String userGender;
    private String userAddress;
    private String sdt;
    private String email;
    private Integer maPhong;
    private String tenPhong;
    private String tinhTrangPhong;
}