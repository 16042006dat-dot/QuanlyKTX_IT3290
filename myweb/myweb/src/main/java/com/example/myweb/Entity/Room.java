package com.example.myweb.Entity;

import jakarta.persistence.*;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import java.util.ArrayList;
import java.util.List;

@Entity
public class Room {

    @Id
    private Integer maPhong;

    private String tenPhong;
    private Integer sucChua;
    private Double giaPhong;
    private String tinhTrang;

    @OneToMany(mappedBy = "room", fetch = FetchType.LAZY)
    @JsonIgnoreProperties("room")
    private List<User> users = new ArrayList<>();

    @OneToMany(mappedBy = "room", cascade = CascadeType.REMOVE)
    @JsonIgnoreProperties("room")
    private List<HopDong> hopDongs = new ArrayList<>();

    // ================= HELPER =================
    public void addUser(User user) {

        if (users == null) users = new ArrayList<>();

        if (users.size() >= sucChua) {
            throw new RuntimeException("Phòng đã đầy");
        }

        if (!users.contains(user)) {
            users.add(user);
        }

        user.setRoom(this); // gọi 1 chiều là đủ
    }

    public void removeUser(User user) {

        if (users != null) {
            users.remove(user);
        }

        user.setRoom(null);
    }

    // GETTER SETTER
    public Integer getMaPhong() { return maPhong; }
    public void setMaPhong(Integer maPhong) { this.maPhong = maPhong; }

    public Integer getSucChua() { return sucChua; }

    public List<User> getUsers() { return users; }
    public void setUsers(List<User> users) { this.users = users; }

    public String getTenPhong() {
        return tenPhong;
    }

    public void setTenPhong(String tenPhong) {
        this.tenPhong = tenPhong;
    }

    public void setSucChua(Integer sucChua) {
        this.sucChua = sucChua;
    }

    public Double getGiaPhong() {
        return giaPhong;
    }

    public void setGiaPhong(Double giaPhong) {
        this.giaPhong = giaPhong;
    }

    public String getTinhTrang() {
        return tinhTrang;
    }

    public void setTinhTrang(String tinhTrang) {
        this.tinhTrang = tinhTrang;
    }

    public List<HopDong> getHopDongs() {
        return hopDongs;
    }

    public void setHopDongs(List<HopDong> hopDongs) {
        this.hopDongs = hopDongs;
    }
    
}