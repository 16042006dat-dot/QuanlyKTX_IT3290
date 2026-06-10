package com.example.myweb.Repository;

import com.example.myweb.Entity.RaVao;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface RaVaoRepository extends JpaRepository<RaVao, Integer> {
    List<RaVao> findByBuilding_BuildingIdInOrderByRecordTimeDesc(List<Integer> buildingIds);
    List<RaVao> findAllByOrderByRecordTimeDesc();
}
