package com.example.myweb.Repository;

import com.example.myweb.Entity.Student;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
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

    default boolean hasActiveContract(String studentId) {
        return findById(studentId)
            .map(student -> student.getContracts().stream()
                .anyMatch(contract -> contract.getStatus() != null &&
                                     contract.getStatus().equals("ACTIVE")))
            .orElse(false);
    }
}
