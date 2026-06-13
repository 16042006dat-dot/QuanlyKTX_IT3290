package com.example.myweb.Repository;

import com.example.myweb.Entity.Room;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface RoomRepository extends JpaRepository<Room, Integer>, JpaSpecificationExecutor<Room> {
    @Query("SELECT r FROM Room r WHERE SIZE(r.students) < r.capacity")
    List<Room> findAvailableRooms();
}
