package com.example.myweb.Controller;

import com.example.myweb.DTO.PhanHoiCreateDTO;
import com.example.myweb.DTO.PhanHoiDTO;
import com.example.myweb.Service.PhanHoiService;
import jakarta.validation.Valid;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.HashMap;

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
    public PhanHoiDTO create(@Valid @RequestBody PhanHoiCreateDTO createDTO) {
        return phanHoiService.create(createDTO);
    }

    // Sinh viên xem các phản hồi của mình
    @GetMapping("/my")
    public List<PhanHoiDTO> getMyFeedbacks() {
        return phanHoiService.getMyFeedbacks();
    }

    // Admin xem toàn bộ phản hồi
    @GetMapping
    public List<PhanHoiDTO> getAll() {
        return phanHoiService.getAll();
    }

    // Nhân viên (bảo vệ/vệ sinh/bảo dưỡng/CSKH) hoặc admin xem phản hồi mình phụ trách
    @GetMapping("/assigned")
    public List<PhanHoiDTO> getAssigned() {
        return phanHoiService.getAssigned();
    }

    // Duyệt / cập nhật trạng thái: admin hoặc nhân viên đúng loại
    @PutMapping("/{feedbackId}/status")
    @PreAuthorize("hasAuthority('FEEDBACK_STATUS_UPDATE')")
    public PhanHoiDTO updateStatus(@PathVariable Integer feedbackId, @RequestBody Map<String, String> request) {
        return phanHoiService.updateStatus(feedbackId, request);
    }

    // CSKH lấy danh sách nhân viên phù hợp để giao việc (lọc theo tòa của sinh viên)
    @GetMapping("/{feedbackId}/eligible-staff")
    @PreAuthorize("hasAuthority('FEEDBACK_ASSIGN')")
    public Map<String, Object> getEligibleStaff(@PathVariable Integer feedbackId) {
        return phanHoiService.getEligibleStaff(feedbackId);
    }

    // CSKH giao phản hồi cho nhân viên xử lý
    @PutMapping("/{feedbackId}/assign/{staffId}")
    @PreAuthorize("hasAuthority('FEEDBACK_ASSIGN')")
    public PhanHoiDTO assign(@PathVariable Integer feedbackId, @PathVariable Integer staffId) {
        return phanHoiService.assignStaff(feedbackId, staffId);
    }

    @GetMapping("/{feedbackId}/comments")
    public List<com.example.myweb.DTO.PhanHoiCommentDTO> getComments(@PathVariable Integer feedbackId) {
        return phanHoiService.getComments(feedbackId);
    }

    @PostMapping("/{feedbackId}/comments")
    public com.example.myweb.DTO.PhanHoiCommentDTO addComment(@PathVariable Integer feedbackId, @Valid @RequestBody com.example.myweb.DTO.PhanHoiCommentCreateDTO dto) {
        return phanHoiService.addComment(feedbackId, dto);
    }
}