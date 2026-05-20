package com.example.myweb.Entity;

import jakarta.persistence.*;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import java.time.LocalDate;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "hop_dong")
public class HopDong {

    @Id
    private Integer maHopDong;

    private LocalDate ngayBatDau;
    private LocalDate ngayKetThuc;
    private Double tienCoc;
    private String trangThai;

    @ManyToOne
    @JoinColumn(name = "mssv")
    @JsonIgnoreProperties({"room", "hopDongs", "account", "phieuThus", "soDienThoais", "phuHuynh"})
    private Student student;

    @ManyToOne
    @JoinColumn(name = "ma_phong")
    @JsonIgnoreProperties({"students", "hopDongs", "toaNha", "hoaDons", "thietBis"})
    private Room room;
}