package com.example.myweb.DTO;

import jakarta.validation.constraints.*;
import lombok.Data;
import java.time.LocalDate;

@Data
public class StudentUpdateDTO {

    @NotBlank(message = "Tên sinh viên không được để trống")
    private String name;
    
    @NotBlank(message = "Lớp không được để trống")
    private String className;
    
    private LocalDate userDate;
    private String userGender;
    
    @Size(max = 500, message = "Địa chỉ không được vượt quá 500 ký tự")
    private String userAddress;
    
    @Pattern(regexp = "^(0|\\+84)\\d{9}$", message = "Số điện thoại không đúng định dạng (10-11 chữ số)")
    private String sdt;
    
    @Email(message = "Email không đúng định dạng")
    private String email;
    
    // ⭐ KHÔNG CÓ maPhong - không được đổi phòng khi sửa thông tin
}