package com.example.myweb.DTO;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import java.time.LocalDate;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class StudentDetailDTO {
    private String studentId;
    private String fullName;
    private String className;
    private LocalDate birthDate;
    private String gender;
    private String address;
    private String phone;
    private String email;
    private Integer roomId;
    private String roomName;
    private String roomStatus;
    private String avatarUrl;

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
