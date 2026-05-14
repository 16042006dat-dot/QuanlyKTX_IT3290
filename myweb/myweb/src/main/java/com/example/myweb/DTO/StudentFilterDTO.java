package com.example.myweb.DTO;

public class StudentFilterDTO {
    private String searchName;
    private String searchMssv;
    private Integer maPhong;
    private Double minGia;    // Đã bổ sung
    private Double maxGia;    // Đã bổ sung
    private String trangThai; // Đã bổ sung (Lọc theo tình trạng phòng)
    private Integer page = 0;
    private Integer size = 10;
    private String sortBy = "mssv";
    private String sortDir = "asc";

    public StudentFilterDTO() {}

    // GETTER SETTER
    public String getSearchName() { return searchName; }
    public void setSearchName(String searchName) { this.searchName = searchName; }
    public String getSearchMssv() { return searchMssv; }
    public void setSearchMssv(String searchMssv) { this.searchMssv = searchMssv; }
    public Integer getMaPhong() { return maPhong; }
    public void setMaPhong(Integer maPhong) { this.maPhong = maPhong; }
    public Double getMinGia() { return minGia; }
    public void setMinGia(Double minGia) { this.minGia = minGia; }
    public Double getMaxGia() { return maxGia; }
    public void setMaxGia(Double maxGia) { this.maxGia = maxGia; }
    public String getTrangThai() { return trangThai; }
    public void setTrangThai(String trangThai) { this.trangThai = trangThai; }
    public Integer getPage() { return page != null ? page : 0; }
    public void setPage(Integer page) { this.page = page; }
    public Integer getSize() { return (size != null && size > 0) ? size : 10; }
    public void setSize(Integer size) { this.size = size; }
    public String getSortBy() { return sortBy; }
    public void setSortBy(String sortBy) { this.sortBy = sortBy; }
    public String getSortDir() { return sortDir; }
    public void setSortDir(String sortDir) { this.sortDir = sortDir; }
}