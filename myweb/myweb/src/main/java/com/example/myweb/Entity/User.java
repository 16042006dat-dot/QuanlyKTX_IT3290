package com.example.myweb.Entity;

import jakarta.persistence.*;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "users")
public class User {

    @Id
    private int id;

    private String name;
    private String className;
    private LocalDate userDate;
    private String userGender;

    @Column(length = 500)
    private String userAddress;

    @ManyToOne
    @JoinColumn(name = "ma_phong")
    @JsonIgnoreProperties("users")
    private Room room;

    @OneToMany(mappedBy = "user", cascade = CascadeType.REMOVE)
    @JsonIgnoreProperties("user")
    private List<HopDong> hopDongs = new ArrayList<>();

    // ================= SYNC CHUẨN =================
    public void setRoom(Room newRoom) {

        // bỏ room cũ
        if (this.room != null) {
            this.room.getUsers().remove(this);
        }

        this.room = newRoom;

        // thêm vào room mới
        if (newRoom != null && !newRoom.getUsers().contains(this)) {
            newRoom.getUsers().add(this);
        }
    }

    // GETTER SETTER
    public int getId() { return id; }
    public void setId(int id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public Room getRoom() { return room; }

    public String getClassName() {
        return className;
    }

    public void setClassName(String className) {
        this.className = className;
    }

    public LocalDate getUserDate() {
        return userDate;
    }

    public void setUserDate(LocalDate userDate) {
        this.userDate = userDate;
    }

    public String getUserGender() {
        return userGender;
    }

    public void setUserGender(String userGender) {
        this.userGender = userGender;
    }

    public String getUserAddress() {
        return userAddress;
    }

    public void setUserAddress(String userAddress) {
        this.userAddress = userAddress;
    }

    public List<HopDong> getHopDongs() {
        return hopDongs;
    }

    public void setHopDongs(List<HopDong> hopDongs) {
        this.hopDongs = hopDongs;
    }
    
}