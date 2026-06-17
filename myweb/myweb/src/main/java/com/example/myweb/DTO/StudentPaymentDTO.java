package com.example.myweb.DTO;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Ket qua tra ve tu PROC dbo.sp_student_payment_report.
 * Thu tu cot khop voi VIEW vw_student_payment.
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class StudentPaymentDTO {
    private String studentId;
    private String fullName;
    private String roomName;
    private String buildingName;
    private Long totalReceipts;
    private Double totalAmount;
    private Double totalPaid;
    private Double totalUnpaid;

    private static double toDouble(Object o) { return o == null ? 0d : ((Number) o).doubleValue(); }
    private static long toLong(Object o) { return o == null ? 0L : ((Number) o).longValue(); }

    public static StudentPaymentDTO fromRow(Object[] r) {
        return new StudentPaymentDTO(
                r[0] == null ? null : r[0].toString(),
                r[1] == null ? null : r[1].toString(),
                r[2] == null ? null : r[2].toString(),
                r[3] == null ? null : r[3].toString(),
                toLong(r[4]),
                toDouble(r[5]),
                toDouble(r[6]),
                toDouble(r[7])
        );
    }
}
