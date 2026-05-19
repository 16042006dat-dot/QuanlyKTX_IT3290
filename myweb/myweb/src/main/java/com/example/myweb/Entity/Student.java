package com.example.myweb.Entity;

import jakarta.persistence.*;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "students")
public class Student {

    @Id
    private String mssv;
    private String name;
    private String className;
    private LocalDate userDate;
    private String userGender;
    @Column(length = 500)
    private String userAddress;
    private String sdt;
    private String email;

    @ManyToOne
    @JoinColumn(name = "ma_phong")
    @JsonIgnoreProperties("students")
    private Room room;

    @OneToMany(mappedBy = "student", cascade = CascadeType.REMOVE)
    @JsonIgnoreProperties("student")
    private List<HopDong> hopDongs = new ArrayList<>();

    @OneToOne(mappedBy = "student", cascade = CascadeType.REMOVE)
    @JsonIgnoreProperties("student")
    private Account account;

    // Thêm vào class Student
    @OneToMany(mappedBy = "student", cascade = CascadeType.ALL)
    private List<PhieuThu> phieuThus = new ArrayList<>();

    @ElementCollection
    @CollectionTable(name = "sinh_vien_sdt", joinColumns = @JoinColumn(name = "ma_sv"))
    @Column(name = "sdt_sv")
    private List<String> soDienThoais = new ArrayList<>();
    
    public void setRoom(Room newRoom) {
        if (this.room != null) {
            this.room.getStudents().remove(this);
        }
        this.room = newRoom;
        if (newRoom != null && !newRoom.getStudents().contains(this)) {
            newRoom.getStudents().add(this);
        }
    }

    public String getMssv() { return mssv; }
    public void setMssv(String mssv) { this.mssv = mssv; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public Room getRoom() { return room; }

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

    public List<HopDong> getHopDongs() { return hopDongs; }
    public void setHopDongs(List<HopDong> hopDongs) { this.hopDongs = hopDongs; }

    public Account getAccount() { return account; }
    public void setAccount(Account account) { this.account = account; }
}