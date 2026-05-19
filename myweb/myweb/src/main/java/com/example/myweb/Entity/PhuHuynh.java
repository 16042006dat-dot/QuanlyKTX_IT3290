package com.example.myweb.Entity;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import java.util.ArrayList;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "phu_huynh")
public class PhuHuynh {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer maPh;

    private String hoPh;
    private String tenDemPh;
    private String tenPh;
    private String diaChi;
    private String ngheNghiep;

    @OneToOne
    @JoinColumn(name = "ma_sv")
    private Student student;

    @ElementCollection
    @CollectionTable(name = "phu_huynh_sdt", joinColumns = @JoinColumn(name = "ma_ph"))
    @Column(name = "sdt_ph")
    private List<String> soDienThoais = new ArrayList<>();
}