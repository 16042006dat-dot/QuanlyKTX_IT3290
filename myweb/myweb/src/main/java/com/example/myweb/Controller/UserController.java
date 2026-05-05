package com.example.myweb.Controller;

import com.example.myweb.Entity.User;
import com.example.myweb.Service.UserService;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/users")
@CrossOrigin("*")
public class UserController {

    private final UserService service;

    public UserController(UserService service) {
        this.service = service;
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'USER')") // Cả Admin và User đều xem được danh sách
    public List<User> getAll() {
        return service.getAll();
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')") // Chỉ Admin mới được tạo sinh viên mới
    public User create(@RequestBody User user) {
        return service.create(user);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')") // Chỉ Admin mới được xóa sinh viên
    public void delete(@PathVariable int id) {
        service.delete(id);
    }

    @GetMapping("/available")
    @PreAuthorize("hasAnyRole('ADMIN', 'USER')") // Cả 2 đều xem được ai chưa có phòng để xếp chỗ
    public List<User> available() {
        return service.available();
    }
}