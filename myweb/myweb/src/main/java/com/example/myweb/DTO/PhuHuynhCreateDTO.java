package com.example.myweb.DTO;

import jakarta.validation.constraints.*;
import lombok.Data;
import java.util.List;

@Data
public class PhuHuynhCreateDTO {

    @NotBlank(message = "Họ tên không được để trống")
    private String fullName;

    private String diaChi;
    private String ngheNghiep;

    @NotEmpty(message = "Phải có ít nhất một sinh viên")
    private List<@NotBlank String> studentMssvs;  // ⭐ Danh sách MSSV của các con

    private List<String> soDienThoais;
}