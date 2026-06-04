package com.example.myweb.Repository;

import com.example.myweb.Entity.ToaNha;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface ToaNhaRepository extends JpaRepository<ToaNha, Integer>, JpaSpecificationExecutor<ToaNha> {
    List<ToaNha> findByManager_StaffId(Integer staffId);
}
