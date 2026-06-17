package com.example.myweb.Repository;

import com.example.myweb.Entity.Student;
import com.example.myweb.DTO.StudentPaymentView;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.Optional;
import java.util.List;

@Repository
public interface StudentRepository extends JpaRepository<Student, String>, JpaSpecificationExecutor<Student> {

    Optional<Student> findByPhone(String phone);
    Optional<Student> findByEmail(String email);
    List<Student> findByClassName(String className);
    List<Student> findByRoom_RoomId(Integer roomId);

    Optional<Student> findByAccount_Username(String username);

    // Doc tu VIEW dbo.vw_student_payment (view nay JOIN qua IX_student_room, IX_receipt_student)
    @Query(value = "SELECT * FROM vw_student_payment ORDER BY totalUnpaid DESC", nativeQuery = true)
    List<StudentPaymentView> findPaymentSummary();

    @Query(value = "SELECT * FROM vw_student_payment WHERE studentId = :studentId", nativeQuery = true)
    StudentPaymentView findPaymentByStudent(@Param("studentId") String studentId);

    default boolean hasActiveContract(String studentId) {
        return findById(studentId)
            .map(student -> student.getContracts().stream()
                .anyMatch(contract -> contract.getStatus() != null &&
                                     contract.getStatus().equals("ACTIVE")))
            .orElse(false);
    }
}
