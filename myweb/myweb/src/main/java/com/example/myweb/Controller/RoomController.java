package com.example.myweb.Controller;

import com.example.myweb.Entity.Room;
import com.example.myweb.Service.RoomService;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/rooms")
@CrossOrigin("*")
public class RoomController {

    private final RoomService service;

    public RoomController(RoomService service) {
        this.service = service;
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'USER')") // Cả 2 đều xem được danh sách phòng
    public List<Room> getAll() {
        return service.getAll();
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'USER')")
    public Room getById(@PathVariable Integer id) {
        return service.getById(id);
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')") // Chỉ Admin mới được tạo phòng mới
    public Room create(@RequestBody Room room) {
        return service.create(room);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')") // Chỉ Admin mới được xóa phòng
    public void delete(@PathVariable Integer id) {
        service.delete(id);
    }

    @PostMapping("/{roomId}/add-user/{userId}")
    @PreAuthorize("hasRole('ADMIN')") // Chỉ Admin (quản lý) mới được xếp người vào phòng
    public Room addUser(@PathVariable Integer roomId,
                        @PathVariable Integer userId) {
        return service.addUser(roomId, userId);
    }

    @DeleteMapping("/{roomId}/remove-user/{userId}")
    @PreAuthorize("hasRole('ADMIN')") // Chỉ Admin mới được đuổi/gỡ người khỏi phòng
    public Room removeUser(@PathVariable Integer roomId,
                           @PathVariable Integer userId) {
        return service.removeUser(roomId, userId);
    }

    @GetMapping("/available")
    @PreAuthorize("hasAnyRole('ADMIN', 'USER')") // Cho phép SV xem phòng nào còn trống để đăng ký
    public List<Room> available() {
        return service.availableRooms();
    }
}