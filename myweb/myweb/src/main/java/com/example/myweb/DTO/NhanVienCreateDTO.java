package com.example.myweb.DTO;

import jakarta.validation.constraints.*;
import lombok.Data;
import java.util.List;

@Data
public class NhanVienCreateDTO {

    @NotNull(message = "Mã nhân viên không được để trống")
    private Integer maNv;

    @NotBlank(message = "Họ tên không được để trống")
    private String fullName;

    @NotBlank(message = "Chức vụ không được để trống")
    private String chucVu;

    private Integer maNguoiPhuTrach;

    private List<String> soDienThoais;
}