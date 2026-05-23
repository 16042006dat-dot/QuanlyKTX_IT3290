package com.example.myweb.DTO;

import jakarta.validation.constraints.*;
import lombok.Data;
import java.util.List;

@Data
public class NhanVienCreateDTO {

    @NotBlank(message = "Họ tên không được để trống")
    private String fullName;

    @NotBlank(message = "Chức vụ không được để trống")
    private String chucVu;

    private Integer maNguoiPhuTrach;

    private List<Integer> toaNhaIds;

    private List<String> soDienThoais;
}