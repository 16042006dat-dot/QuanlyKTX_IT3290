package com.example.myweb.Controller;

import com.example.myweb.Entity.HopDong;
import com.example.myweb.Service.HopDongService;
import org.springframework.security.access.prepost.PreAuthorize; // Quan trọng
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/hop-dong")
@CrossOrigin("*")
public class HopDongController {

    private final HopDongService service;

    public HopDongController(HopDongService service) {
        this.service = service;
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'USER')") // Cả 2 đều được xem
    public List<HopDong> getAll() {
        return service.getAll();
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')") // Chỉ Admin mới được tạo hợp đồng cho SV
    public HopDong create(@RequestBody HopDong hd) {
        return service.create(hd);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')") // Chỉ Admin mới được sửa nội dung hợp đồng
    public HopDong update(@PathVariable int id,
                          @RequestBody HopDong hd) {
        return service.update(id, hd);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')") // Chỉ Admin mới được xóa/hủy hợp đồng
    public void delete(@PathVariable int id) {
        service.delete(id);
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'USER')")
    public HopDong getById(@PathVariable int id) {
        return service.getById(id);
    }
}