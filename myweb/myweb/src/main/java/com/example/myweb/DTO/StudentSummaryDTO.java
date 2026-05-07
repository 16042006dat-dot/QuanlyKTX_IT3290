package com.example.myweb.DTO;

public class StudentSummaryDTO {
    private String mssv;
    private String name;
    private String className;
    private Integer maPhong;
    private String tenPhong;

    public StudentSummaryDTO() {}

    public StudentSummaryDTO(String mssv, String name, String className, Integer maPhong, String tenPhong) {
        this.mssv = mssv;
        this.name = name;
        this.className = className;
        this.maPhong = maPhong;
        this.tenPhong = tenPhong;
    }

    public String getMssv() { return mssv; }
    public void setMssv(String mssv) { this.mssv = mssv; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getClassName() { return className; }
    public void setClassName(String className) { this.className = className; }

    public Integer getMaPhong() { return maPhong; }
    public void setMaPhong(Integer maPhong) { this.maPhong = maPhong; }

    public String getTenPhong() { return tenPhong; }
    public void setTenPhong(String tenPhong) { this.tenPhong = tenPhong; }
}