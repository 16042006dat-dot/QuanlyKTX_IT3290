package com.example.myweb.Entity;

import jakarta.persistence.*;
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
@Table(name = "toa_nha")
public class ToaNha {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer maToa;

    private String tenToa;
    private Integer soTang;

    @Column(name = "ngay_bd")
    private LocalDate ngayBD;

    @ManyToOne
    @JoinColumn(name = "ma_nv")
    private NhanVien quanLy;

    @OneToMany(mappedBy = "toaNha", cascade = CascadeType.ALL)
    private List<Room> rooms = new ArrayList<>();
}