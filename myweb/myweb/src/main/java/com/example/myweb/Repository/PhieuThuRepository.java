package com.example.myweb.Repository;

import com.example.myweb.Entity.PhieuThu;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface PhieuThuRepository extends JpaRepository<PhieuThu, Integer>, JpaSpecificationExecutor<PhieuThu> {
    List<PhieuThu> findByStudent_StudentId(String studentId);
    List<PhieuThu> findByInvoice_InvoiceId(Integer invoiceId);
}
