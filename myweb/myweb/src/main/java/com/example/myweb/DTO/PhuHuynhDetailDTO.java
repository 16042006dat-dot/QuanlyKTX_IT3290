package com.example.myweb.DTO;

import lombok.Data;
import java.util.List;

@Data
public class PhuHuynhDetailDTO {
    private Integer maPh;
    private String fullName;
    private String diaChi;
    private String ngheNghiep;
    private List<StudentSummaryDTO> students;  // ⭐ Danh sách con (sinh viên)
    private List<String> soDienThoais;
}