package com.example.myweb.Controller;

import com.example.myweb.DTO.PhanHoiCreateDTO;
import com.example.myweb.DTO.PhanHoiDTO;
import com.example.myweb.Service.PhanHoiService;
import jakarta.validation.Valid;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/phan-hoi")
@CrossOrigin("*")
public class PhanHoiController {

    private final PhanHoiService phanHoiService;

    public PhanHoiController(PhanHoiService phanHoiService) {
        this.phanHoiService = phanHoiService;
    }

    // Sinh viên gửi phản hồi mới
    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'USER')")
    public PhanHoiDTO create(@Valid @RequestBody PhanHoiCreateDTO createDTO) {
        return phanHoiService.create(createDTO);
    }

    // Sinh viên xem các phản hồi của mình
    @GetMapping("/my")
    @PreAuthorize("hasAnyRole('ADMIN', 'USER')")
    public List<PhanHoiDTO> getMyFeedbacks() {
        return phanHoiService.getMyFeedbacks();
    }

    // Admin xem toàn bộ phản hồi
    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'CSKH')")
    public List<PhanHoiDTO> getAll() {
        return phanHoiService.getAll();
    }

    // Nhân viên (bảo vệ/vệ sinh/bảo dưỡng/CSKH) hoặc admin xem phản hồi mình phụ trách
    @GetMapping("/assigned")
    @PreAuthorize("hasAnyRole('ADMIN', 'BAOVE', 'VESINH', 'BAODUONG', 'QUANLY', 'CSKH')")
    public List<PhanHoiDTO> getAssigned() {
        return phanHoiService.getAssigned();
    }

    // Duyệt / cập nhật trạng thái: admin hoặc nhân viên đúng loại
    @PutMapping("/{feedbackId}/status")
    @PreAuthorize("hasAnyRole('ADMIN', 'BAOVE', 'VESINH', 'BAODUONG', 'CSKH')")
    public PhanHoiDTO updateStatus(@PathVariable Integer feedbackId, @RequestBody Map<String, String> request) {
        return phanHoiService.updateStatus(feedbackId, request.get("status"));
    }

    // CSKH giao phản hồi cho nhân viên xử lý
    @PutMapping("/{feedbackId}/assign/{staffId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'CSKH')")
    public PhanHoiDTO assign(@PathVariable Integer feedbackId, @PathVariable Integer staffId) {
        return phanHoiService.assignStaff(feedbackId, staffId);
    }
}
