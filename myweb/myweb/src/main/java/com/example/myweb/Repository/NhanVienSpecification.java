package com.example.myweb.Repository;

import com.example.myweb.Entity.NhanVien;
import com.example.myweb.DTO.NhanVienFilterDTO;
import org.springframework.data.jpa.domain.Specification;
import jakarta.persistence.criteria.*;

public class NhanVienSpecification {

    public static Specification<NhanVien> filter(NhanVienFilterDTO filterDTO) {
        return (root, query, cb) -> {
            Predicate predicate = cb.conjunction();

            if (filterDTO.getSearchStaffId() != null) {
                predicate = cb.and(predicate, cb.equal(root.get("staffId"), filterDTO.getSearchStaffId()));
            }

            if (filterDTO.getSearchName() != null && !filterDTO.getSearchName().isEmpty()) {
                predicate = cb.and(predicate,
                    cb.like(cb.lower(root.get("fullName")), "%" + filterDTO.getSearchName().toLowerCase() + "%"));
            }

            if (filterDTO.getPosition() != null && !filterDTO.getPosition().isEmpty()) {
                predicate = cb.and(predicate, cb.equal(root.get("position"), filterDTO.getPosition()));
            }

            return predicate;
        };
    }
}
