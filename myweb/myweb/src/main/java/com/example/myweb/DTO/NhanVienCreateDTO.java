package com.example.myweb.DTO;

import jakarta.validation.constraints.*;
import lombok.Data;
import java.util.List;

@Data
public class NhanVienCreateDTO {

    @NotBlank(message = "Họ tên không được để trống")
    private String fullName;

    @NotBlank(message = "Chức vụ không được để trống")
    private String position;

    private Integer supervisorId;

    private List<Integer> buildingIds;

    private List<String> phoneNumbers;

    // Tùy chọn: tạo tài khoản đăng nhập ngay khi thêm nhân viên
    private String username;
    private String password;
}
