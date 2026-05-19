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
@Table(name = "hoa_don")
public class HoaDon {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer maHoaDon;

    @Column(nullable = false)
    private LocalDate ngayLap;

    private String trangThaiHoaDon; // PENDING, PAID, CANCELLED

    private Double soNuoc;

    private Double soDien;

    @ManyToOne
    @JoinColumn(name = "ma_phong")
    private Room room;

    @OneToMany(mappedBy = "hoaDon", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private List<PhieuThu> phieuThus = new ArrayList<>();

    // Helper method
    public void addPhieuThu(PhieuThu phieuThu) {
        phieuThus.add(phieuThu);
        phieuThu.setHoaDon(this);
    }

    public void removePhieuThu(PhieuThu phieuThu) {
        phieuThus.remove(phieuThu);
        phieuThu.setHoaDon(null);
    }
}