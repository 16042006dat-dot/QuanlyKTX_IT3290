package com.example.myweb.Entity;

import jakarta.persistence.*;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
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

    @OneToMany(mappedBy = "student", cascade = CascadeType.ALL)
    private List<PhieuThu> phieuThus = new ArrayList<>();

    @ElementCollection
    @CollectionTable(name = "sinh_vien_sdt", joinColumns = @JoinColumn(name = "ma_sv"))
    @Column(name = "sdt_sv")
    private List<String> soDienThoais = new ArrayList<>();
    
    @ManyToOne
    @JoinColumn(name = "ma_ph")
    @JsonIgnoreProperties("students")
    private PhuHuynh phuHuynh;

    // Helper method đồng bộ 2 chiều với Room
    public void setRoom(Room newRoom) {
        if (this.room != null) {
            this.room.getStudents().remove(this);
        }
        this.room = newRoom;
        if (newRoom != null && !newRoom.getStudents().contains(this)) {
            newRoom.getStudents().add(this);
        }
    }
}