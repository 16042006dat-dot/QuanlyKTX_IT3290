    package com.example.myweb.DTO;

public class HopDongFilterDTO {
    private String searchStudentName;
    private String searchStudentMssv;
    private Integer searchRoomMaPhong;
    private String trangThai;
    private Integer page = 0;
    private Integer size = 10;
    private String sortBy = "maHopDong";
    private String sortDir = "asc";

    // getters & setters
    public String getSearchStudentName() { return searchStudentName; }
    public void setSearchStudentName(String searchStudentName) { this.searchStudentName = searchStudentName; }

    public String getSearchStudentMssv() { return searchStudentMssv; }
    public void setSearchStudentMssv(String searchStudentMssv) { this.searchStudentMssv = searchStudentMssv; }

    public Integer getSearchRoomMaPhong() { return searchRoomMaPhong; }
    public void setSearchRoomMaPhong(Integer searchRoomMaPhong) { this.searchRoomMaPhong = searchRoomMaPhong; }

    public String getTrangThai() { return trangThai; }
    public void setTrangThai(String trangThai) { this.trangThai = trangThai; }

    public Integer getPage() { return page; }
    public void setPage(Integer page) { this.page = page; }

    public Integer getSize() { return size; }
    public void setSize(Integer size) { this.size = size; }

    public String getSortBy() { return sortBy; }
    public void setSortBy(String sortBy) { this.sortBy = sortBy; }

    public String getSortDir() { return sortDir; }
    public void setSortDir(String sortDir) { this.sortDir = sortDir; }
}