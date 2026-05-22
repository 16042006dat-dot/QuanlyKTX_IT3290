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
@Table(name = "nhan_vien")
public class NhanVien {

    @Id
    // ⭐ BỎ @GeneratedValue - user tự nhập mã
    private Integer maNv;

    private String fullName;
    private String chucVu;

    @ManyToOne
    @JoinColumn(name = "ma_nguoi_phu_trach")
    private NhanVien nguoiPhuTrach;

    @OneToMany(mappedBy = "nguoiPhuTrach", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private List<NhanVien> nhanVienDuocQuanLy = new ArrayList<>();

    @OneToMany(mappedBy = "quanLy")
    private List<ToaNha> toaNhas = new ArrayList<>();

    @ElementCollection
    @CollectionTable(name = "nhan_vien_sdt", joinColumns = @JoinColumn(name = "ma_nv"))
    @Column(name = "sdt_nv")
    private List<String> soDienThoais = new ArrayList<>();

    public void addNhanVienCapDuoi(NhanVien nv) {
        nhanVienDuocQuanLy.add(nv);
        nv.setNguoiPhuTrach(this);
    }
}