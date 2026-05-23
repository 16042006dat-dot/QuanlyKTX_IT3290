package com.example.myweb.Repository;

import com.example.myweb.Entity.HopDong;
import com.example.myweb.DTO.HopDongFilterDTO;
import org.springframework.data.jpa.domain.Specification;
import jakarta.persistence.criteria.*;

public class HopDongSpecification {

    public static Specification<HopDong> filter(HopDongFilterDTO filterDTO) {
        return (root, query, cb) -> {
            Predicate predicate = cb.conjunction();

            // Join với student và room để lọc
            Join<Object, Object> studentJoin = root.join("student", JoinType.LEFT);
            Join<Object, Object> roomJoin = root.join("room", JoinType.LEFT);

            if (filterDTO.getSearchMaHopDong() != null) {
                predicate = cb.and(predicate,
                        cb.equal(root.get("maHopDong"), filterDTO.getSearchMaHopDong()));
            }
            
            if (filterDTO.getSearchStudentName() != null && !filterDTO.getSearchStudentName().trim().isEmpty()) {
                predicate = cb.and(predicate,
                        cb.like(cb.lower(studentJoin.get("name")), "%" + filterDTO.getSearchStudentName().toLowerCase() + "%"));
            }

            if (filterDTO.getSearchStudentMssv() != null && !filterDTO.getSearchStudentMssv().trim().isEmpty()) {
                predicate = cb.and(predicate,
                        cb.like(cb.lower(studentJoin.get("mssv")), "%" + filterDTO.getSearchStudentMssv().toLowerCase() + "%"));
            }

            if (filterDTO.getSearchRoomMaPhong() != null) {
                predicate = cb.and(predicate,
                        cb.equal(roomJoin.get("maPhong"), filterDTO.getSearchRoomMaPhong()));
            }

            if (filterDTO.getTrangThai() != null && !filterDTO.getTrangThai().trim().isEmpty()) {
                predicate = cb.and(predicate,
                        cb.equal(root.get("trangThai"), filterDTO.getTrangThai()));
            }

            if (filterDTO.getSearchStartDate() != null) {
                predicate = cb.and(predicate,
                        cb.greaterThanOrEqualTo(root.get("ngayBatDau"), filterDTO.getSearchStartDate()));
            }

            if (filterDTO.getSearchEndDate() != null) {
                predicate = cb.and(predicate,
                        cb.lessThanOrEqualTo(root.get("ngayKetThuc"), filterDTO.getSearchEndDate()));
            }

            return predicate;
        };
    }
}