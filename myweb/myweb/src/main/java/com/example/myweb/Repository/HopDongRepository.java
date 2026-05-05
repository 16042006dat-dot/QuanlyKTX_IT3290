package com.example.myweb.Repository;

import com.example.myweb.Entity.HopDong;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface HopDongRepository extends JpaRepository<HopDong, Integer> {
    List<HopDong> findByUserId(int userId);
}