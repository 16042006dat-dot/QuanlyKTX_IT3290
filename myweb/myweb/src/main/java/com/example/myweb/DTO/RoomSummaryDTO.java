package com.example.myweb.DTO;

public class RoomSummaryDTO {
    private Integer maPhong;
    private String tenPhong;
    private Integer sucChua;
    private Double giaPhong;
    private String tinhTrang;
    private Integer soLuongSinhVienHienTai;

    public RoomSummaryDTO() {}

    public RoomSummaryDTO(Integer maPhong, String tenPhong, Integer sucChua, Double giaPhong, String tinhTrang, Integer soLuongSinhVienHienTai) {
        this.maPhong = maPhong;
        this.tenPhong = tenPhong;
        this.sucChua = sucChua;
        this.giaPhong = giaPhong;
        this.tinhTrang = tinhTrang;
        this.soLuongSinhVienHienTai = soLuongSinhVienHienTai;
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

    public Integer getSoLuongSinhVienHienTai() { return soLuongSinhVienHienTai; }
    public void setSoLuongSinhVienHienTai(Integer soLuongSinhVienHienTai) { this.soLuongSinhVienHienTai = soLuongSinhVienHienTai; }
}