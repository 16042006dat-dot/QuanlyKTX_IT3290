package com.example.myweb.Service;

import com.example.myweb.DTO.StudentPaymentDTO;
import jakarta.persistence.EntityManager;
import jakarta.persistence.ParameterMode;
import jakarta.persistence.PersistenceContext;
import jakarta.persistence.StoredProcedureQuery;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class ReportService {

    @PersistenceContext
    private EntityManager em;

    /**
     * Goi PROC dbo.sp_student_payment_report (proc nay doc tu VIEW vw_student_payment).
     */
    @Transactional(readOnly = true)
    @SuppressWarnings("unchecked")
    public List<StudentPaymentDTO> getPaymentReport(String studentId) {
        StoredProcedureQuery query = em.createStoredProcedureQuery("dbo.sp_student_payment_report");
        query.registerStoredProcedureParameter("student_id", String.class, ParameterMode.IN);
        query.setParameter("student_id", studentId);

        List<Object[]> rows = query.getResultList();
        return rows.stream().map(StudentPaymentDTO::fromRow).toList();
    }
}
