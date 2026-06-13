package com.example.myweb.Repository;

import com.example.myweb.Entity.HoaDon;
import com.example.myweb.DTO.HoaDonFilterDTO;
import org.springframework.data.jpa.domain.Specification;
import jakarta.persistence.criteria.*;

public class HoaDonSpecification {

    public static Specification<HoaDon> filter(HoaDonFilterDTO filterDTO) {
        return (root, query, cb) -> {
            Predicate predicate = cb.conjunction();

            if (filterDTO.getStatus() != null && !filterDTO.getStatus().isEmpty()) {
                predicate = cb.and(predicate,
                    cb.equal(root.get("status"), filterDTO.getStatus()));
            }

            if (filterDTO.getRoomId() != null) {
                predicate = cb.and(predicate,
                    cb.equal(root.get("room").get("roomId"), filterDTO.getRoomId()));
            }

            if (filterDTO.getInvoiceId() != null) {
                predicate = cb.and(predicate,
                    cb.equal(root.get("invoiceId"), filterDTO.getInvoiceId()));
            }

            if (filterDTO.getFromDate() != null) {
                predicate = cb.and(predicate,
                    cb.greaterThanOrEqualTo(root.get("issueDate"), filterDTO.getFromDate()));
            }

            if (filterDTO.getToDate() != null) {
                predicate = cb.and(predicate,
                    cb.lessThanOrEqualTo(root.get("issueDate"), filterDTO.getToDate()));
            }

            return predicate;
        };
    }
}
