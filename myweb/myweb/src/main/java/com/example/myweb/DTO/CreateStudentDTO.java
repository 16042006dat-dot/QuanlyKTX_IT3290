package com.example.myweb.DTO;

import jakarta.validation.constraints.*;
import java.time.LocalDate;

public class CreateStudentDTO {
    
    @NotBlank(message = "Mã số sinh viên không được để trống")
    private String mssv;
    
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
    
    private Integer maPhong;

     @Size(min = 6, message = "Mật khẩu phải có ít nhất 6 ký tự")
    private String password;

    public CreateStudentDTO() {}

    public String getMssv() { return mssv; }
    public void setMssv(String mssv) { this.mssv = mssv; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getClassName() { return className; }
    public void setClassName(String className) { this.className = className; }

    public LocalDate getUserDate() { return userDate; }
    public void setUserDate(LocalDate userDate) { this.userDate = userDate; }

    public String getUserGender() { return userGender; }
    public void setUserGender(String userGender) { this.userGender = userGender; }

    public String getUserAddress() { return userAddress; }
    public void setUserAddress(String userAddress) { this.userAddress = userAddress; }

    public String getSdt() { return sdt; }
    public void setSdt(String sdt) { this.sdt = sdt; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public Integer getMaPhong() { return maPhong; }
    public void setMaPhong(Integer maPhong) { this.maPhong = maPhong; }

    public String getPassword() { return password; }
    public void setPassword(String password) { this.password = password; }
}