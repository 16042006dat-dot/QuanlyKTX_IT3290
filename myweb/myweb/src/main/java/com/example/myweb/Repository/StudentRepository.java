package com.example.myweb.Repository;

import com.example.myweb.Entity.Student;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.stereotype.Repository;
import java.util.Optional;
import java.util.List;

@Repository
public interface StudentRepository extends JpaRepository<Student, String>, JpaSpecificationExecutor<Student> {
    
    Optional<Student> findBySdt(String sdt);
    Optional<Student> findByEmail(String email);
    List<Student> findByClassName(String className);
    List<Student> findByRoom_MaPhong(Integer maPhong);
    
    Optional<Student> findByAccount_Username(String username);

    default boolean hasActiveContract(String mssv) {
        return findById(mssv)
            .map(student -> student.getHopDongs().stream()
                .anyMatch(contract -> contract.getTrangThai() != null && 
                                     contract.getTrangThai().equals("ACTIVE")))
            .orElse(false);
    }
}