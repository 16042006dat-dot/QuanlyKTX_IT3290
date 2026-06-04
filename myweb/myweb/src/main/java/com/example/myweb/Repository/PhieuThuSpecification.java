package com.example.myweb.Repository;

import com.example.myweb.Entity.PhieuThu;
import com.example.myweb.DTO.PhieuThuFilterDTO;
import org.springframework.data.jpa.domain.Specification;
import jakarta.persistence.criteria.*;

public class PhieuThuSpecification {

    public static Specification<PhieuThu> filter(PhieuThuFilterDTO filterDTO) {
        return (root, query, cb) -> {
            Predicate predicate = cb.conjunction();

            if (filterDTO.getReceiptId() != null) {
                predicate = cb.and(predicate,
                    cb.equal(root.get("receiptId"), filterDTO.getReceiptId()));
            }

            if (filterDTO.getPaymentDate() != null) {
                predicate = cb.and(predicate,
                    cb.equal(root.get("paymentDate"), filterDTO.getPaymentDate()));
            }

            if (filterDTO.getStatus() != null && !filterDTO.getStatus().isEmpty()) {
                predicate = cb.and(predicate,
                    cb.equal(root.get("status"), filterDTO.getStatus()));
            }

            if (filterDTO.getStudentId() != null && !filterDTO.getStudentId().isEmpty()) {
                predicate = cb.and(predicate,
                    cb.like(cb.lower(root.get("student").get("studentId")), "%" + filterDTO.getStudentId().toLowerCase() + "%"));
            }

            if (filterDTO.getStudentName() != null && !filterDTO.getStudentName().isEmpty()) {
                predicate = cb.and(predicate,
                    cb.like(cb.lower(root.get("student").get("fullName")), "%" + filterDTO.getStudentName().toLowerCase() + "%"));
            }

            if (filterDTO.getInvoiceId() != null) {
                predicate = cb.and(predicate,
                    cb.equal(root.get("invoice").get("invoiceId"), filterDTO.getInvoiceId()));
            }

            return predicate;
        };
    }
}
