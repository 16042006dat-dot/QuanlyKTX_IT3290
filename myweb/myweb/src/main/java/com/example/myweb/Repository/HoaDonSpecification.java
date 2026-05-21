package com.example.myweb.Repository;

import com.example.myweb.Entity.HoaDon;
import com.example.myweb.DTO.HoaDonFilterDTO;
import org.springframework.data.jpa.domain.Specification;
import jakarta.persistence.criteria.*;

public class HoaDonSpecification {

    public static Specification<HoaDon> filter(HoaDonFilterDTO filterDTO) {
        return (root, query, cb) -> {
            Predicate predicate = cb.conjunction();

            if (filterDTO.getTrangThaiHoaDon() != null && !filterDTO.getTrangThaiHoaDon().isEmpty()) {
                predicate = cb.and(predicate,
                    cb.equal(root.get("trangThaiHoaDon"), filterDTO.getTrangThaiHoaDon()));
            }

            if (filterDTO.getMaPhong() != null) {
                predicate = cb.and(predicate,
                    cb.equal(root.get("room").get("maPhong"), filterDTO.getMaPhong()));
            }

            if (filterDTO.getTenPhong() != null && !filterDTO.getTenPhong().isEmpty()) {
                predicate = cb.and(predicate,
                    cb.like(cb.lower(root.get("room").get("tenPhong")), "%" + filterDTO.getTenPhong().toLowerCase() + "%"));
            }

            if (filterDTO.getTuNgay() != null) {
                predicate = cb.and(predicate,
                    cb.greaterThanOrEqualTo(root.get("ngayLap"), filterDTO.getTuNgay()));
            }

            if (filterDTO.getDenNgay() != null) {
                predicate = cb.and(predicate,
                    cb.lessThanOrEqualTo(root.get("ngayLap"), filterDTO.getDenNgay()));
            }

            return predicate;
        };
    }
}