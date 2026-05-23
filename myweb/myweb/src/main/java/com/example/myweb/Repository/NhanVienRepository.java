package com.example.myweb.Repository;

import com.example.myweb.Entity.NhanVien;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface NhanVienRepository extends JpaRepository<NhanVien, Integer>, JpaSpecificationExecutor<NhanVien> {
    List<NhanVien> findByNguoiPhuTrach_MaNv(Integer maNguoiPhuTrach);
    List<NhanVien> findByNguoiPhuTrachIsNull();
    Optional<NhanVien> findByChucVuAndMaNv(String chucVu, Integer maNv);
}