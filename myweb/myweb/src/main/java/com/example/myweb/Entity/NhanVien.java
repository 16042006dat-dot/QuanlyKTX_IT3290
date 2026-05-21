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
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer maNv;

    private String hoNv;
    private String tenDemNv;
    private String tenNv;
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

    // Helper method - thêm nhân viên cấp dưới
    public void addNhanVienCapDuoi(NhanVien nv) {
        nhanVienDuocQuanLy.add(nv);
        nv.setNguoiPhuTrach(this);
    }

    public String getFullName() {
        return (hoNv != null ? hoNv : "") + " " + 
               (tenDemNv != null ? tenDemNv : "") + " " + 
               (tenNv != null ? tenNv : "").trim();
    }
}