package com.example.myweb.Repository;

import com.example.myweb.Entity.PhuHuynh;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface PhuHuynhRepository extends JpaRepository<PhuHuynh, Integer>, JpaSpecificationExecutor<PhuHuynh> {
    Optional<PhuHuynh> findByStudents_StudentId(String studentId);
    List<PhuHuynh> findByStudents_StudentIdIn(List<String> studentIds);
}
