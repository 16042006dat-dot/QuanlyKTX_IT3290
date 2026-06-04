package com.example.myweb.Repository;

import com.example.myweb.Entity.ToaNha;
import com.example.myweb.DTO.ToaNhaFilterDTO;
import org.springframework.data.jpa.domain.Specification;
import jakarta.persistence.criteria.*;

public class ToaNhaSpecification {

    public static Specification<ToaNha> filter(ToaNhaFilterDTO filterDTO) {
        return (root, query, cb) -> {
            Predicate predicate = cb.conjunction();

            if (filterDTO.getSearchBuildingId() != null) {
                predicate = cb.and(predicate, cb.equal(root.get("buildingId"), filterDTO.getSearchBuildingId()));
            }

            if (filterDTO.getSearchBuildingName() != null && !filterDTO.getSearchBuildingName().isEmpty()) {
                predicate = cb.and(predicate,
                    cb.like(cb.lower(root.get("buildingName")), "%" + filterDTO.getSearchBuildingName().toLowerCase() + "%"));
            }

            if (filterDTO.getManagerName() != null && !filterDTO.getManagerName().isEmpty()) {
                predicate = cb.and(predicate,
                    cb.like(cb.lower(root.get("manager").get("fullName")), "%" + filterDTO.getManagerName().toLowerCase() + "%"));
            }

            return predicate;
        };
    }
}
