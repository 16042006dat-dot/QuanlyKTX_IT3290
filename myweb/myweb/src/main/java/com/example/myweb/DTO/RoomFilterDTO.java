package com.example.myweb.DTO;

public class RoomFilterDTO {
    private String searchTenPhong;
    private Integer searchMaPhong;
    private Double minGia;
    private Double maxGia;
    private String tinhTrang;
    private Integer page = 0;
    private Integer size = 10;
    private String sortBy = "maPhong";
    private String sortDir = "asc";

    public RoomFilterDTO() {}

    public String getSearchTenPhong() { return searchTenPhong; }
    public void setSearchTenPhong(String searchTenPhong) { this.searchTenPhong = searchTenPhong; }

    public Integer getSearchMaPhong() { return searchMaPhong; }
    public void setSearchMaPhong(Integer searchMaPhong) { this.searchMaPhong = searchMaPhong; }

    public Double getMinGia() { return minGia; }
    public void setMinGia(Double minGia) { this.minGia = minGia; }

    public Double getMaxGia() { return maxGia; }
    public void setMaxGia(Double maxGia) { this.maxGia = maxGia; }

    public String getTinhTrang() { return tinhTrang; }
    public void setTinhTrang(String tinhTrang) { this.tinhTrang = tinhTrang; }

    public Integer getPage() { return page != null ? page : 0; }
    public void setPage(Integer page) { this.page = page; }

    public Integer getSize() { return (size != null && size > 0) ? size : 10; }
    public void setSize(Integer size) { this.size = size; }

    public String getSortBy() { return sortBy; }
    public void setSortBy(String sortBy) { this.sortBy = sortBy; }
    
    public String getSortDir() { return sortDir; }
    public void setSortDir(String sortDir) { this.sortDir = sortDir; }

}