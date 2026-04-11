package com.example.myweb.Controller;

import com.example.myweb.Entity.Nhanvien;
import com.example.myweb.Repository.NhanvienRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/nhanvien")
@CrossOrigin("*")
public class NhanvienController {

    @Autowired
    private NhanvienRepository repository;

    @GetMapping
    public List<Nhanvien> getAll() {
        return repository.findAll();
    }

    @PostMapping
    public Nhanvien create(@RequestBody Nhanvien nv) {
        return repository.save(nv);
    }

    @GetMapping("/subordinates/{managerId}")
    public List<Nhanvien> getSubordinates(@PathVariable String managerId) {
        return repository.findAll().stream()
                .filter(nv -> nv.getNguoiPhuTrach() != null && managerId.equals(nv.getNguoiPhuTrach().getMaNV()))
                .toList();
    }

    // Gán sếp với điều kiện kiểm tra độc quyền
    @PutMapping("/assign/{subId}/{managerId}")
    public ResponseEntity<?> assign(@PathVariable String subId, @PathVariable String managerId) {
        Nhanvien sub = repository.findById(subId).orElse(null);
        Nhanvien manager = repository.findById(managerId).orElse(null);

        if (sub == null || manager == null) return ResponseEntity.badRequest().body("Không tìm thấy nhân viên");
        
        // KIỂM TRA: Nếu người này đã có sếp rồi thì không cho gán nữa
        if (sub.getNguoiPhuTrach() != null) {
            return ResponseEntity.badRequest().body("Nhân viên này đã có người quản lý rồi!");
        }

        sub.setNguoiPhuTrach(manager);
        repository.save(sub);
        return ResponseEntity.ok(sub);
    }

    @PutMapping("/unassign/{subId}")
    public Nhanvien unassign(@PathVariable String subId) {
        Nhanvien sub = repository.findById(subId).orElse(null);
        if (sub != null) {
            sub.setNguoiPhuTrach(null);
            return repository.save(sub);
        }
        return null;
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable String id) {
        List<Nhanvien> subordinates = repository.findAll().stream()
                .filter(nv -> nv.getNguoiPhuTrach() != null && id.equals(nv.getNguoiPhuTrach().getMaNV()))
                .toList();
        for (Nhanvien s : subordinates) {
            s.setNguoiPhuTrach(null);
            repository.save(s);
        }
        repository.deleteById(id);
    }
}