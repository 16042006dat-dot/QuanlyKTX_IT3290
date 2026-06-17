package com.example.myweb.Repository;

import com.example.myweb.Entity.ThietBi;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface ThietBiRepository extends JpaRepository<ThietBi, Integer> {
    List<ThietBi> findByRoom_RoomId(Integer roomId);
    org.springframework.data.domain.Page<ThietBi> findByNextMaintenanceDateLessThanEqualOrNextMaintenanceDateIsNull(java.time.LocalDate date, org.springframework.data.domain.Pageable pageable);
}
