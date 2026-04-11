package com.example.myweb.Repository;

import com.example.myweb.Entity.Nhanvien; // Sửa import này
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface NhanvienRepository extends JpaRepository<Nhanvien, String> {
}