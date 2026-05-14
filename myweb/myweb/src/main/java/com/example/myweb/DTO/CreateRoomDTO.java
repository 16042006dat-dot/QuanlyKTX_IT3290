package com.example.myweb.DTO;

import jakarta.validation.constraints.*;

public class CreateRoomDTO {

    @NotNull(message = "Mã phòng không được để trống")
    private Integer maPhong;

    @NotBlank(message = "Tên phòng không được để trống")
    private String tenPhong;

    @NotNull(message = "Sức chứa không được để trống")
    @Min(value = 1, message = "Sức chứa tối thiểu là 1")
    private Integer sucChua;

    @NotNull(message = "Giá phòng không được để trống")
    @Positive(message = "Giá phòng phải lớn hơn 0")
    private Double giaPhong;

    @NotBlank(message = "Tình trạng không được để trống")
    private String tinhTrang; // Ví dụ: "TRONG", "DAY", "DANG_SUA"

    public CreateRoomDTO() {}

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
}