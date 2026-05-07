package com.example.myweb.DTO;

import java.util.List;

public class RoomDetailDTO {
    private Integer maPhong;
    private String tenPhong;
    private Integer sucChua;
    private Double giaPhong;
    private String tinhTrang;
    private List<StudentSummaryDTO> students; // Danh sách sinh viên trong phòng (tóm tắt)

    public RoomDetailDTO() {}

    public RoomDetailDTO(Integer maPhong, String tenPhong, Integer sucChua, Double giaPhong, String tinhTrang, List<StudentSummaryDTO> students) {
        this.maPhong = maPhong;
        this.tenPhong = tenPhong;
        this.sucChua = sucChua;
        this.giaPhong = giaPhong;
        this.tinhTrang = tinhTrang;
        this.students = students;
    }

    // GETTER SETTER
    public Integer getMaPhong() { return maPhong; }
    public void setMaPhong(Integer maPhong) { this.maPhong = maPhong; }

    public String getTenPhong() { return tenPhong; }
    public void setTenPhong(String tenPhong) { this.tenPhong = tenPhong; }

    public Integer getSucChua() { return sucChua; }
    public void setSucChua(Integer sucChua) { this.sucChua = sucChua; }

    public Double getGiaPhong() { return giaPhong; }
    public void setGiaPhong(Double giaPhong) { this.giaPhong = giaPhong; }

    public String getTinhTrang() { return tinhTrang; }
    public void setTinhTrang(String tinhTrang) { this.tinhTrang = tinhTrang; }

    public List<StudentSummaryDTO> getStudents() { return students; }
    public void setStudents(List<StudentSummaryDTO> students) { this.students = students; }
}