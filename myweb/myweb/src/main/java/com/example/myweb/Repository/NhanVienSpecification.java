package com.example.myweb.Repository;

import com.example.myweb.Entity.NhanVien;
import com.example.myweb.DTO.NhanVienFilterDTO;
import org.springframework.data.jpa.domain.Specification;
import jakarta.persistence.criteria.*;

public class NhanVienSpecification {

    public static Specification<NhanVien> filter(NhanVienFilterDTO filterDTO) {
        return (root, query, cb) -> {
            Predicate predicate = cb.conjunction();

            if (filterDTO.getSearchTen() != null && !filterDTO.getSearchTen().isEmpty()) {
                Predicate ho = cb.like(cb.lower(root.get("hoNv")), "%" + filterDTO.getSearchTen().toLowerCase() + "%");
                Predicate ten = cb.like(cb.lower(root.get("tenNv")), "%" + filterDTO.getSearchTen().toLowerCase() + "%");
                predicate = cb.and(predicate, cb.or(ho, ten));
            }

            if (filterDTO.getChucVu() != null && !filterDTO.getChucVu().isEmpty()) {
                predicate = cb.and(predicate, cb.equal(root.get("chucVu"), filterDTO.getChucVu()));
            }

            if (filterDTO.getMaNguoiPhuTrach() != null) {
                predicate = cb.and(predicate, cb.equal(root.get("nguoiPhuTrach").get("maNv"), filterDTO.getMaNguoiPhuTrach()));
            }

            return predicate;
        };
    }
}