package com.example.myweb.DTO;

import jakarta.validation.constraints.*;
import lombok.Data;
import java.util.List;

@Data
public class PhuHuynhCreateDTO {

    @NotNull(message = "Mã phụ huynh không được để trống")
    private Integer maPh;

    @NotBlank(message = "Họ tên không được để trống")
    private String fullName;

    private String diaChi;
    private String ngheNghiep;

    private List<String> soDienThoais;
}