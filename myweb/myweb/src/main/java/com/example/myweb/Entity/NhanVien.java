package com.example.myweb.Entity;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import java.util.ArrayList;
import java.util.List;

import com.fasterxml.jackson.annotation.JsonIgnore;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "nhan_vien")
public class NhanVien {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer maNv;

    private String fullName;
    private String chucVu;

    @ManyToOne
    @JoinColumn(name = "ma_nguoi_phu_trach")
    private NhanVien nguoiPhuTrach;

    @OneToMany(mappedBy = "nguoiPhuTrach", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private List<NhanVien> nhanVienDuocQuanLy = new ArrayList<>();

    @OneToMany(mappedBy = "quanLy")
    @JsonIgnore 
    private List<ToaNha> toaNhas = new ArrayList<>();

    @ElementCollection
    @CollectionTable(name = "nhan_vien_sdt", joinColumns = @JoinColumn(name = "ma_nv"))
    @Column(name = "sdt_nv")
    private List<String> soDienThoais = new ArrayList<>();

    public void addNhanVienCapDuoi(NhanVien nv) {
        nhanVienDuocQuanLy.add(nv);
        nv.setNguoiPhuTrach(this);
    }
    
    public void addToaNha(ToaNha toaNha) {
        toaNhas.add(toaNha);
        toaNha.setQuanLy(this);
    }
    
    public void removeToaNha(ToaNha toaNha) {
        toaNhas.remove(toaNha);
        toaNha.setQuanLy(null);
    }
}