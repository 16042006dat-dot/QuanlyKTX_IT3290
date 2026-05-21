package com.example.myweb.Repository;

import com.example.myweb.Entity.Student;
import com.example.myweb.DTO.StudentFilterDTO;
import org.springframework.data.jpa.domain.Specification;
import jakarta.persistence.criteria.*;

public class StudentSpecification {

    public static Specification<Student> filter(StudentFilterDTO filterDTO) {
        return (root, query, cb) -> {
            Predicate predicate = cb.conjunction();

            if (filterDTO.getSearchName() != null && !filterDTO.getSearchName().trim().isEmpty()) {
                predicate = cb.and(predicate, 
                    cb.like(cb.lower(root.get("name")), "%" + filterDTO.getSearchName().toLowerCase() + "%"));
            }

            if (filterDTO.getSearchMssv() != null && !filterDTO.getSearchMssv().trim().isEmpty()) {
                predicate = cb.and(predicate,
                    cb.like(cb.lower(root.get("mssv")), "%" + filterDTO.getSearchMssv().toLowerCase() + "%"));
            }

            if (filterDTO.getMaPhong() != null) {
                predicate = cb.and(predicate,
                    cb.equal(root.get("room").get("maPhong"), filterDTO.getMaPhong()));
            }
            return predicate;
        };
    }
}