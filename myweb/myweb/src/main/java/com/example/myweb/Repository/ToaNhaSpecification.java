package com.example.myweb.Repository;

import com.example.myweb.Entity.ToaNha;
import com.example.myweb.DTO.ToaNhaFilterDTO;
import org.springframework.data.jpa.domain.Specification;
import jakarta.persistence.criteria.*;

public class ToaNhaSpecification {

    public static Specification<ToaNha> filter(ToaNhaFilterDTO filterDTO) {
        return (root, query, cb) -> {
            Predicate predicate = cb.conjunction();
            
            if (filterDTO.getSearchmaToa() != null) {
                predicate = cb.and(predicate, cb.equal(root.get("maToa"), filterDTO.getSearchmaToa()));
            }

            if (filterDTO.getSearchTenToa() != null && !filterDTO.getSearchTenToa().isEmpty()) {
                predicate = cb.and(predicate,
                    cb.like(cb.lower(root.get("tenToa")), "%" + filterDTO.getSearchTenToa().toLowerCase() + "%"));
            }

            if (filterDTO.getNguoiQuanLy() != null && !filterDTO.getNguoiQuanLy().isEmpty()) {
                predicate = cb.and(predicate,
                    cb.like(cb.lower(root.get("quanLy").get("fullName")), "%" + filterDTO.getNguoiQuanLy().toLowerCase() + "%"));
            }

            return predicate;
        };
    }
}