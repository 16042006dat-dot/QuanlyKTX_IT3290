package com.example.myweb.Repository;

import com.example.myweb.Entity.Room;
import com.example.myweb.DTO.RoomFilterDTO;
import org.springframework.data.jpa.domain.Specification;
import jakarta.persistence.criteria.*;

public class RoomSpecification {

    public static Specification<Room> filter(RoomFilterDTO filterDTO) {
        return (root, query, cb) -> {
            Predicate predicate = cb.conjunction();

            if (filterDTO.getSearchTenPhong() != null && !filterDTO.getSearchTenPhong().trim().isEmpty()) {
                predicate = cb.and(predicate,
                    cb.like(cb.lower(root.get("tenPhong")), "%" + filterDTO.getSearchTenPhong().toLowerCase() + "%"));
            }

            if (filterDTO.getSearchMaPhong() != null) {
                predicate = cb.and(predicate,
                    cb.equal(root.get("maPhong"), filterDTO.getSearchMaPhong()));
            }

            if (filterDTO.getMinGia() != null) {
                predicate = cb.and(predicate,
                    cb.greaterThanOrEqualTo(root.get("giaPhong"), filterDTO.getMinGia()));
            }

            if (filterDTO.getMaxGia() != null) {
                predicate = cb.and(predicate,
                    cb.lessThanOrEqualTo(root.get("giaPhong"), filterDTO.getMaxGia()));
            }

            if (filterDTO.getTinhTrang() != null && !filterDTO.getTinhTrang().trim().isEmpty()) {
                predicate = cb.and(predicate,
                    cb.equal(root.get("tinhTrang"), filterDTO.getTinhTrang()));
            }

            return predicate;
        };
    }
}