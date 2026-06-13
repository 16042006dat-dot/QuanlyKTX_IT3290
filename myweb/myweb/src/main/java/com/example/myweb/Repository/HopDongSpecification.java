package com.example.myweb.Repository;

import com.example.myweb.Entity.HopDong;
import com.example.myweb.DTO.HopDongFilterDTO;
import org.springframework.data.jpa.domain.Specification;
import jakarta.persistence.criteria.*;

public class HopDongSpecification {

    public static Specification<HopDong> filter(HopDongFilterDTO filterDTO) {
        return (root, query, cb) -> {
            Predicate predicate = cb.conjunction();

            Join<Object, Object> studentJoin = root.join("student", JoinType.LEFT);
            Join<Object, Object> roomJoin = root.join("room", JoinType.LEFT);

            if (filterDTO.getSearchContractId() != null) {
                predicate = cb.and(predicate,
                        cb.equal(root.get("contractId"), filterDTO.getSearchContractId()));
            }

            if (filterDTO.getSearchStudentName() != null && !filterDTO.getSearchStudentName().trim().isEmpty()) {
                predicate = cb.and(predicate,
                        cb.like(cb.lower(studentJoin.get("fullName")), "%" + filterDTO.getSearchStudentName().toLowerCase() + "%"));
            }

            if (filterDTO.getSearchStudentId() != null && !filterDTO.getSearchStudentId().trim().isEmpty()) {
                predicate = cb.and(predicate,
                        cb.like(cb.lower(studentJoin.get("studentId")), "%" + filterDTO.getSearchStudentId().toLowerCase() + "%"));
            }

            if (filterDTO.getSearchRoomId() != null) {
                predicate = cb.and(predicate,
                        cb.equal(roomJoin.get("roomId"), filterDTO.getSearchRoomId()));
            }

            if (filterDTO.getStatus() != null && !filterDTO.getStatus().trim().isEmpty()) {
                predicate = cb.and(predicate,
                        cb.equal(root.get("status"), filterDTO.getStatus()));
            }

            if (filterDTO.getSearchStartDate() != null) {
                predicate = cb.and(predicate,
                        cb.greaterThanOrEqualTo(root.get("startDate"), filterDTO.getSearchStartDate()));
            }

            if (filterDTO.getSearchEndDate() != null) {
                predicate = cb.and(predicate,
                        cb.lessThanOrEqualTo(root.get("endDate"), filterDTO.getSearchEndDate()));
            }

            return predicate;
        };
    }
}
