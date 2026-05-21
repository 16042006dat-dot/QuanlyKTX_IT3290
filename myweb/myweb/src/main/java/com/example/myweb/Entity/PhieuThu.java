package com.example.myweb.Entity;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import java.time.LocalDate;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "phieu_thu")
public class PhieuThu {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer maPhieu;

    private Double soTienPhaiDong;

    private String trangThaiPhieuThu; // PENDING, PAID, OVERDUE

    private LocalDate ngayDong;

    @ManyToOne
    @JoinColumn(name = "ma_sv")
    private Student student;

    @ManyToOne
    @JoinColumn(name = "ma_hoa_don")
    private HoaDon hoaDon;
}