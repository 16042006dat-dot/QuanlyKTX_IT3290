package com.example.myweb.Repository;

import com.example.myweb.Entity.PhanHoi;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface PhanHoiRepository extends JpaRepository<PhanHoi, Integer> {

    List<PhanHoi> findByStudent_StudentIdOrderByCreatedAtDesc(String studentId);

    List<PhanHoi> findAllByOrderByCreatedAtDesc();

    List<PhanHoi> findByCategoryOrderByCreatedAtDesc(String category);

    // Lọc theo category VÀ tòa nhà (qua student → room → building)
    List<PhanHoi> findByCategoryAndStudent_Room_Building_BuildingIdInOrderByCreatedAtDesc(
            String category, List<Integer> buildingIds);

    // Lọc theo tòa nhà (mọi loại) - dùng cho QUANLY xem phản hồi tòa mình quản lý
    List<PhanHoi> findByStudent_Room_Building_BuildingIdInOrderByCreatedAtDesc(
            List<Integer> buildingIds);

    // Phản hồi được CSKH giao đích danh cho nhân viên - dùng cho BAOVE/VESINH/BAODUONG
    List<PhanHoi> findByAssignedStaff_StaffIdOrderByCreatedAtDesc(Integer staffId);
}
