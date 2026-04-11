package com.example.myweb.Entity;

import jakarta.persistence.*;
import lombok.Data;

@Entity
@Table(name = "nhan_vien")
@Data
public class Nhanvien {

    @Id
    @Column(name = "ma_nv")
    private String maNV;

    private String hoNV;
    private String tenDemNV;
    private String tenNV;
    private String chucVu;
    private String sdtNV;
    private String gioiTinh;

    @ManyToOne
    @JoinColumn(name = "ma_nguoi_pt")
    private Nhanvien nguoiPhuTrach;
}