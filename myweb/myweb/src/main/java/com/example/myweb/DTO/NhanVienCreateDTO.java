package com.example.myweb.DTO;

import jakarta.validation.constraints.*;
import lombok.Data;
import java.util.List;

@Data
public class NhanVienCreateDTO {

    @NotBlank(message = "Họ không được để trống")
    private String hoNv;

    private String tenDemNv;

    @NotBlank(message = "Tên không được để trống")
    private String tenNv;

    @NotBlank(message = "Chức vụ không được để trống")
    private String chucVu;

    private Integer maNguoiPhuTrach;  // ID của người quản lý

    private List<String> soDienThoais;
}