package com.example.myweb.Repository;

import com.example.myweb.Entity.Student;
import com.example.myweb.DTO.StudentFilterDTO;
import org.springframework.data.jpa.domain.Specification;
import jakarta.persistence.criteria.*;

import java.util.List;

public class StudentSpecification {

    // Lọc sinh viên thuộc các tòa cho trước (qua room.building). Danh sách rỗng -> không khớp gì.
    public static Specification<Student> inBuildings(List<Integer> buildingIds) {
        return (root, query, cb) -> {
            if (buildingIds == null || buildingIds.isEmpty()) {
                return cb.disjunction();
            }
            return root.get("room").get("building").get("buildingId").in(buildingIds);
        };
    }

    public static Specification<Student> filter(StudentFilterDTO filterDTO) {
        return (root, query, cb) -> {
            Predicate predicate = cb.conjunction();

            if (filterDTO.getSearchName() != null && !filterDTO.getSearchName().trim().isEmpty()) {
                predicate = cb.and(predicate,
                    cb.like(cb.lower(root.get("fullName")), "%" + filterDTO.getSearchName().toLowerCase() + "%"));
            }

            if (filterDTO.getSearchStudentId() != null && !filterDTO.getSearchStudentId().trim().isEmpty()) {
                predicate = cb.and(predicate,
                    cb.like(cb.lower(root.get("studentId")), "%" + filterDTO.getSearchStudentId().toLowerCase() + "%"));
            }

            if (filterDTO.getSearchRoomId() != null) {
                predicate = cb.and(predicate,
                    cb.equal(root.get("room").get("roomId"), filterDTO.getSearchRoomId()));
            }

            if (filterDTO.getSearchClass() != null && !filterDTO.getSearchClass().trim().isEmpty()) {
                predicate = cb.and(predicate,
                    cb.like(cb.lower(root.get("className")), "%" + filterDTO.getSearchClass().toLowerCase() + "%"));
            }

            return predicate;
        };
    }
}
