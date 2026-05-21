package com.example.myweb.Repository;

import com.example.myweb.Entity.PhuHuynh;
import com.example.myweb.DTO.PhuHuynhFilterDTO;
import org.springframework.data.jpa.domain.Specification;
import jakarta.persistence.criteria.*;

public class PhuHuynhSpecification {

    public static Specification<PhuHuynh> filter(PhuHuynhFilterDTO filterDTO) {
        return (root, query, cb) -> {
            Predicate predicate = cb.conjunction();

            if (filterDTO.getSearchFullName() != null && !filterDTO.getSearchFullName().isEmpty()) {
                predicate = cb.and(predicate,
                    cb.like(cb.lower(root.get("fullName")), "%" + filterDTO.getSearchFullName().toLowerCase() + "%"));
            }

            if (filterDTO.getStudentMssv() != null && !filterDTO.getStudentMssv().isEmpty()) {
                Join<Object, Object> studentJoin = root.join("students", JoinType.LEFT);
                predicate = cb.and(predicate,
                    cb.like(cb.lower(studentJoin.get("mssv")), "%" + filterDTO.getStudentMssv().toLowerCase() + "%"));
            }

            if (filterDTO.getStudentName() != null && !filterDTO.getStudentName().isEmpty()) {
                Join<Object, Object> studentJoin = root.join("students", JoinType.LEFT);
                predicate = cb.and(predicate,
                    cb.like(cb.lower(studentJoin.get("name")), "%" + filterDTO.getStudentName().toLowerCase() + "%"));
            }

            return predicate;
        };
    }
}