package com.example.myweb.Repository;

import com.example.myweb.Entity.PhieuThu;
import com.example.myweb.DTO.PhieuThuFilterDTO;
import org.springframework.data.jpa.domain.Specification;
import jakarta.persistence.criteria.*;

public class PhieuThuSpecification {

    public static Specification<PhieuThu> filter(PhieuThuFilterDTO filterDTO) {
        return (root, query, cb) -> {
            Predicate predicate = cb.conjunction();

            if(filterDTO.getMaPhieu() != null ) {
                predicate = cb.and(predicate,
                    cb.equal(root.get("maPhieu"), filterDTO.getMaPhieu()));
            }

            if (filterDTO.getNgayDong() != null ) {
                predicate = cb.and(predicate,
                    cb.equal(root.get("ngayDong"), filterDTO.getNgayDong()));
            }

            if (filterDTO.getTrangThaiPhieuThu() != null && !filterDTO.getTrangThaiPhieuThu().isEmpty()) {
                predicate = cb.and(predicate,
                    cb.equal(root.get("trangThaiPhieuThu"), filterDTO.getTrangThaiPhieuThu()));
            }

            if (filterDTO.getStudentMssv() != null && !filterDTO.getStudentMssv().isEmpty()) {
                predicate = cb.and(predicate,
                    cb.like(cb.lower(root.get("student").get("mssv")), "%" + filterDTO.getStudentMssv().toLowerCase() + "%"));
            }

            if (filterDTO.getStudentName() != null && !filterDTO.getStudentName().isEmpty()) {
                predicate = cb.and(predicate,
                    cb.like(cb.lower(root.get("student").get("name")), "%" + filterDTO.getStudentName().toLowerCase() + "%"));
            }

            if (filterDTO.getMaHoaDon() != null) {
                predicate = cb.and(predicate,
                    cb.equal(root.get("hoaDon").get("maHoaDon"), filterDTO.getMaHoaDon()));
            }

            
            return predicate;
        };
    }
}