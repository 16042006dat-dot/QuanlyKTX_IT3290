package com.example.myweb.DTO;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class StudentSummaryDTO {
    private String mssv;
    private String name;
    private String className;
    private Integer maPhong;
    private String tenPhong;
    private Integer maPhuHuynh;
    private String tenPhuHuynh;
}