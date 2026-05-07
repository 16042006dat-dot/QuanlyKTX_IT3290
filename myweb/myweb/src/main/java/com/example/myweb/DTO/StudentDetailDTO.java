package com.example.myweb.DTO;

import java.time.LocalDate;

public class StudentDetailDTO {
    private String mssv;
    private String name;
    private String className;
    private LocalDate userDate;
    private String userGender;
    private String userAddress;
    private String sdt;
    private String email;
    private Integer maPhong;
    private String tenPhong;
    private String tinhTrangPhong;  // BỔ SUNG: lấy từ room.tinhTrang

    public StudentDetailDTO() {}

    public StudentDetailDTO(String mssv, String name, String className, LocalDate userDate,
                           String userGender, String userAddress, String sdt, String email,
                           Integer maPhong, String tenPhong, String tinhTrangPhong) {
        this.mssv = mssv;
        this.name = name;
        this.className = className;
        this.userDate = userDate;
        this.userGender = userGender;
        this.userAddress = userAddress;
        this.sdt = sdt;
        this.email = email;
        this.maPhong = maPhong;
        this.tenPhong = tenPhong;
        this.tinhTrangPhong = tinhTrangPhong;
    }

    // GETTER SETTER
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

    public String getTenPhong() { return tenPhong; }
    public void setTenPhong(String tenPhong) { this.tenPhong = tenPhong; }

    public String getTinhTrangPhong() { return tinhTrangPhong; }
    public void setTinhTrangPhong(String tinhTrangPhong) { this.tinhTrangPhong = tinhTrangPhong; }
}