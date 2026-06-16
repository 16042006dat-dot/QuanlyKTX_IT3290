package com.example.myweb.DTO;

/**
 * Projection cho VIEW dbo.vw_student_payment.
 * Ten getter khop voi alias cot trong view (studentId, fullName, ...).
 */
public interface StudentPaymentView {
    String getStudentId();
    String getFullName();
    String getRoomName();
    String getBuildingName();
    Long getTotalReceipts();
    Double getTotalAmount();
    Double getTotalPaid();
    Double getTotalUnpaid();
}
