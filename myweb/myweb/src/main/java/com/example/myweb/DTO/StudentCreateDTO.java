package com.example.myweb.DTO;

import jakarta.validation.constraints.*;
import lombok.Data;
import java.time.LocalDate;

@Data
public class StudentCreateDTO {

    @NotBlank(message = "Mã số sinh viên không được để trống")
    private String studentId;

    @NotBlank(message = "Tên sinh viên không được để trống")
    private String fullName;

    @NotBlank(message = "Lớp không được để trống")
    private String className;

    private LocalDate birthDate;
    private String gender;

    @Size(max = 500, message = "Địa chỉ không được vượt quá 500 ký tự")
    private String address;

    @Pattern(regexp = "^(0|\\+84)\\d{9}$", message = "Số điện thoại không đúng định dạng (10-11 chữ số)")
    private String phone;

    @Email(message = "Email không đúng định dạng")
    private String email;

    private Integer roomId;

    @Size(min = 6, message = "Mật khẩu phải có ít nhất 6 ký tự")
    private String password;

    // Thông tin cá nhân bổ sung
    private String idCard;
    private String ethnicity;
    private String priorityGroup;

    // Lớp học / ngành trúng tuyển
    private String major;
    private String majorCode;
    private String course;

    // Hộ khẩu
    private String province;
    private String district;
    private String ward;
    private String contactInfo;

    // Nhân thân - Bố
    private String fatherName;
    private Integer fatherBirthYear;
    private String fatherPhone;
    private String fatherAddress;

    // Nhân thân - Mẹ
    private String motherName;
    private Integer motherBirthYear;
    private String motherPhone;
    private String motherAddress;
}
