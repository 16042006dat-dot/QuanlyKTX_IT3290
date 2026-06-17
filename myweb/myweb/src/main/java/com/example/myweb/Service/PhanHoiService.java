package com.example.myweb.Service;

import com.example.myweb.DTO.NhanVienSummaryDTO;
import com.example.myweb.DTO.PhanHoiCreateDTO;
import com.example.myweb.DTO.PhanHoiDTO;
import com.example.myweb.Entity.NhanVien;
import com.example.myweb.Entity.PhanHoi;
import com.example.myweb.Entity.Room;
import com.example.myweb.Entity.Student;
import com.example.myweb.Entity.ToaNha;
import com.example.myweb.Exception.AppException;
import com.example.myweb.Repository.NhanVienRepository;
import com.example.myweb.Repository.PhanHoiCommentRepository;
import com.example.myweb.Repository.PhanHoiRepository;
import com.example.myweb.Repository.StudentRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Lazy;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Collections;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class PhanHoiService {

    private final PhanHoiRepository phanHoiRepository;
    private final StudentRepository studentRepository;
    private final NhanVienService nhanVienService;
    private final NhanVienRepository nhanVienRepository;
    private final PhanHoiCommentRepository phanHoiCommentRepository;
    @Autowired private PermissionService perm;

    public PhanHoiService(PhanHoiRepository phanHoiRepository,
                          StudentRepository studentRepository,
                          @Lazy NhanVienService nhanVienService,
                          NhanVienRepository nhanVienRepository,
                          PhanHoiCommentRepository phanHoiCommentRepository) {
        this.phanHoiRepository = phanHoiRepository;
        this.studentRepository = studentRepository;
        this.nhanVienService = nhanVienService;
        this.nhanVienRepository = nhanVienRepository;
        this.phanHoiCommentRepository = phanHoiCommentRepository;
    }

    private boolean isAdmin() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null) return false;
        return auth.getAuthorities().stream().anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
    }

    // Vai trò hiện tại không có tiền tố ROLE_ (vd ADMIN, BAOVE, VESINH...)
    private String getCurrentRole() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null) return null;
        return auth.getAuthorities().stream()
                .map(a -> a.getAuthority())
                .filter(a -> a.startsWith("ROLE_"))
                .map(a -> a.substring(5))
                .findFirst().orElse(null);
    }

    private boolean isCskh() {
        return "CSKH".equals(getCurrentRole());
    }

    private String getCurrentUsername() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null) return "anonymous";
        return auth.getName();
    }

    private PhanHoiDTO toDTO(PhanHoi phanHoi) {
        PhanHoiDTO dto = new PhanHoiDTO();
        dto.setFeedbackId(phanHoi.getFeedbackId());
        dto.setCategory(phanHoi.getCategory());
        dto.setContent(phanHoi.getContent());
        dto.setStatus(phanHoi.getStatus());
        dto.setCreatedAt(phanHoi.getCreatedAt());
        Student student = phanHoi.getStudent();
        if (student != null) {
            dto.setStudentId(student.getStudentId());
            dto.setStudentName(student.getFullName());
        }
        NhanVien assigned = phanHoi.getAssignedStaff();
        if (assigned != null) {
            dto.setAssignedStaffId(assigned.getStaffId());
            dto.setAssignedStaffName(assigned.getFullName());
        }
        dto.setMaterialCost(phanHoi.getMaterialCost());
        dto.setRepairNote(phanHoi.getRepairNote());
        return dto;
    }

    // Sinh viên tạo phản hồi mới
    @Transactional
    public PhanHoiDTO create(PhanHoiCreateDTO createDTO) {
        String username = getCurrentUsername();
        if (username == null || "anonymous".equals(username)) {
            throw new AppException("Không tìm thấy người dùng");
        }

        Student student = studentRepository.findByAccount_Username(username)
                .orElseThrow(() -> new AppException("Chỉ sinh viên mới có thể gửi phản hồi"));

        PhanHoi phanHoi = new PhanHoi();
        phanHoi.setStudent(student);
        phanHoi.setCategory(createDTO.getCategory());
        phanHoi.setContent(createDTO.getContent());
        phanHoi.setStatus("Chưa xử lý");

        phanHoi = phanHoiRepository.save(phanHoi);
        return toDTO(phanHoi);
    }

    // Sinh viên xem các phản hồi của chính mình
    public List<PhanHoiDTO> getMyFeedbacks() {
        String username = getCurrentUsername();
        Student student = studentRepository.findByAccount_Username(username)
                .orElseThrow(() -> new AppException("Không tìm thấy sinh viên"));

        return phanHoiRepository.findByStudent_StudentIdOrderByCreatedAtDesc(student.getStudentId())
                .stream().map(this::toDTO).collect(Collectors.toList());
    }

    // Admin xem toàn bộ phản hồi
    public List<PhanHoiDTO> getAll() {
        if (!isAdmin()) {
            throw new AppException("Chỉ admin mới có quyền xem toàn bộ phản hồi");
        }
        return phanHoiRepository.findAllByOrderByCreatedAtDesc()
                .stream().map(this::toDTO).collect(Collectors.toList());
    }

    // Phản hồi mà người dùng hiện tại được phụ trách:
    // - Admin / CSKH: tất cả, không lọc tòa
    // - QUANLY: TẤT CẢ loại phản hồi của sinh viên trong tòa mình quản lý
    // - Nhân viên (BAOVE/VESINH/BAODUONG): chỉ loại của mình + lọc theo tòa nhà
    public List<PhanHoiDTO> getAssigned() {
        if (isAdmin() || isCskh()) {
            return phanHoiRepository.findAllByOrderByCreatedAtDesc()
                    .stream().map(this::toDTO).collect(Collectors.toList());
        }

        String role = getCurrentRole();

        // QUANLY: xem mọi loại phản hồi của sinh viên trong tòa mình quản lý
        if ("QUANLY".equals(role)) {
            List<Integer> buildingIds = nhanVienService.getStaffBuildingIds();
            if (buildingIds.isEmpty()) {
                return Collections.emptyList();
            }
            return phanHoiRepository
                    .findByStudent_Room_Building_BuildingIdInOrderByCreatedAtDesc(buildingIds)
                    .stream().map(this::toDTO).collect(Collectors.toList());
        }

        // BAOVE/VESINH/BAODUONG: chỉ thấy phản hồi được CSKH giao đích danh cho mình
        if ("BAOVE".equals(role) || "VESINH".equals(role) || "BAODUONG".equals(role)) {
            NhanVien me = nhanVienService.getCurrentStaff();
            if (me == null) {
                return Collections.emptyList();
            }
            return phanHoiRepository
                    .findByAssignedStaff_StaffIdOrderByCreatedAtDesc(me.getStaffId())
                    .stream().map(this::toDTO).collect(Collectors.toList());
        }

        throw new AppException("Bạn không có quyền xem phản hồi");
    }

    // Các vai trò xử lý được phản hồi (CSKH có thể giao việc cho)
    private static final java.util.Set<String> FEEDBACK_ROLES =
            java.util.Set.of("QUANLY", "BAOVE", "VESINH", "BAODUONG");

    /**
     * Trả về danh sách nhân viên phù hợp để CSKH giao việc.
     * - Sinh viên không ở tòa nào → cskhHandles=true (CSKH tự đảm nhận).
     * - Có tòa → chỉ hiện nhân viên xử lý phản hồi (Quản lý/Bảo vệ/Vệ sinh/Bảo dưỡng)
     *   thuộc ĐÚNG tòa đó (được gán hoặc quản lý tòa). Không hiện nhân viên tòa khác / chưa gán tòa.
     */
    public Map<String, Object> getEligibleStaff(Integer feedbackId) {
        perm.require("FEEDBACK_ASSIGN");
        PhanHoi phanHoi = phanHoiRepository.findById(feedbackId)
                .orElseThrow(() -> new AppException("Không tìm thấy phản hồi"));

        Student student = phanHoi.getStudent();
        Room room = (student != null) ? student.getRoom() : null;
        ToaNha building = (room != null) ? room.getBuilding() : null;

        Map<String, Object> result = new HashMap<>();

        // Lấy tất cả nhân viên có vai trò xử lý phản hồi
        List<NhanVien> allFeedbackStaff = nhanVienRepository.findAll().stream()
                .filter(nv -> FEEDBACK_ROLES.contains(NhanVienService.positionToRole(nv.getPosition())))
                .collect(Collectors.toList());

        if (building == null) {
            // SV chưa ở tòa: nếu là Admin thì vẫn hiện toàn bộ nhân viên
            if (isAdmin()) {
                result.put("cskhHandles", false);
                result.put("buildingName", "Không xác định (SV chưa có phòng)");
                result.put("eligibleStaff", allFeedbackStaff.stream()
                        .map(this::toStaffSummaryDTO).collect(Collectors.toList()));
            } else {
                result.put("cskhHandles", true);
                result.put("buildingName", null);
                result.put("eligibleStaff", List.of());
            }
            return result;
        }

        Integer buildingId = building.getBuildingId();
        result.put("cskhHandles", false);
        result.put("buildingName", building.getBuildingName());

        // Admin: hiện TẤT CẢ nhân viên xử lý phản hồi, không giới hạn tòa
        if (isAdmin()) {
            result.put("eligibleStaff", allFeedbackStaff.stream()
                    .map(this::toStaffSummaryDTO).collect(Collectors.toList()));
            return result;
        }

        // CSKH/QUANLY: lọc theo tòa
        List<NhanVienSummaryDTO> eligible = allFeedbackStaff.stream()
                .filter(nv -> {
                    boolean assignedHere = nv.getAssignedBuilding() != null
                            && buildingId.equals(nv.getAssignedBuilding().getBuildingId());
                    boolean managesHere = nv.getBuildings().stream()
                            .anyMatch(b -> buildingId.equals(b.getBuildingId()));
                    return assignedHere || managesHere;
                })
                .map(this::toStaffSummaryDTO)
                .collect(Collectors.toList());

        // Nếu không có nhân viên nào gán cho tòa → hiện toàn bộ nhân viên
        if (eligible.isEmpty()) {
            eligible = allFeedbackStaff.stream()
                    .map(this::toStaffSummaryDTO).collect(Collectors.toList());
            result.put("buildingName", building.getBuildingName() + " (hiện tất cả NV)");
        }

        result.put("eligibleStaff", eligible);
        return result;
    }

    private NhanVienSummaryDTO toStaffSummaryDTO(NhanVien nv) {
        NhanVienSummaryDTO dto = new NhanVienSummaryDTO();
        dto.setStaffId(nv.getStaffId());
        dto.setFullName(nv.getFullName());
        dto.setPosition(nv.getPosition());
        if (nv.getAccount() != null) {
            dto.setAccountUsername(nv.getAccount().getUsername());
            dto.setAccountActive(!nv.getAccount().isDeleted());
        }
        return dto;
    }

    // CSKH giao phản hồi cho nhân viên cụ thể
    @Transactional
    public PhanHoiDTO assignStaff(Integer feedbackId, Integer staffId) {
        perm.require("FEEDBACK_ASSIGN");
        PhanHoi phanHoi = phanHoiRepository.findById(feedbackId)
                .orElseThrow(() -> new AppException("Không tìm thấy phản hồi"));
        NhanVien staff = nhanVienRepository.findById(staffId)
                .orElseThrow(() -> new AppException("Không tìm thấy nhân viên"));
        phanHoi.setAssignedStaff(staff);
        phanHoi.setStatus("Đang xử lý");
        return toDTO(phanHoiRepository.save(phanHoi));
    }

    // Cập nhật trạng thái xử lý (duyệt):
    // - Admin: mọi phản hồi
    // - Nhân viên: chỉ phản hồi đúng loại mình phụ trách
    @Transactional
    public PhanHoiDTO updateStatus(Integer feedbackId, java.util.Map<String, String> request) {
        String status = request.get("status");
        if (status == null || !List.of("Chưa xử lý", "Đang xử lý", "Đã xử lý").contains(status)) {
            throw new AppException("Trạng thái không hợp lệ");
        }

        PhanHoi phanHoi = phanHoiRepository.findById(feedbackId)
                .orElseThrow(() -> new AppException("Không tìm thấy phản hồi"));

        perm.require("FEEDBACK_STATUS_UPDATE");

        phanHoi.setStatus(status);

        if (request.containsKey("materialCost") && request.get("materialCost") != null && !request.get("materialCost").trim().isEmpty()) {
            try {
                phanHoi.setMaterialCost(Double.parseDouble(request.get("materialCost")));
            } catch (NumberFormatException ignored) {}
        }
        if (request.containsKey("repairNote") && request.get("repairNote") != null) {
            phanHoi.setRepairNote(request.get("repairNote"));
        }

        phanHoi = phanHoiRepository.save(phanHoi);
        return toDTO(phanHoi);
    }

    private com.example.myweb.DTO.PhanHoiCommentDTO toCommentDTO(com.example.myweb.Entity.PhanHoiComment comment) {
        com.example.myweb.DTO.PhanHoiCommentDTO dto = new com.example.myweb.DTO.PhanHoiCommentDTO();
        dto.setId(comment.getId());
        dto.setFeedbackId(comment.getPhanHoi().getFeedbackId());
        dto.setSenderType(comment.getSenderType());
        dto.setSenderId(comment.getSenderId());
        dto.setSenderName(comment.getSenderName());
        dto.setContent(comment.getContent());
        dto.setCreatedAt(comment.getCreatedAt());
        return dto;
    }

    public List<com.example.myweb.DTO.PhanHoiCommentDTO> getComments(Integer feedbackId) {
        // Có thể kiểm tra quyền xem phản hồi ở đây nếu cần, hiện tại cho phép lấy
        return phanHoiCommentRepository.findByPhanHoi_FeedbackIdOrderByCreatedAtAsc(feedbackId)
                .stream().map(this::toCommentDTO).collect(Collectors.toList());
    }

    @Transactional
    public com.example.myweb.DTO.PhanHoiCommentDTO addComment(Integer feedbackId, com.example.myweb.DTO.PhanHoiCommentCreateDTO dto) {
        PhanHoi phanHoi = phanHoiRepository.findById(feedbackId)
                .orElseThrow(() -> new AppException("Không tìm thấy phản hồi"));
        
        com.example.myweb.Entity.PhanHoiComment comment = new com.example.myweb.Entity.PhanHoiComment();
        comment.setPhanHoi(phanHoi);
        comment.setContent(dto.getContent());
        
        String username = getCurrentUsername();
        if (username == null || "anonymous".equals(username)) throw new AppException("Yêu cầu đăng nhập");
        
        // Xác định người gửi
        Student student = studentRepository.findByAccount_Username(username).orElse(null);
        if (student != null) {
            // Là sinh viên
            if (!phanHoi.getStudent().getStudentId().equals(student.getStudentId())) {
                throw new AppException("Không có quyền bình luận vào phản hồi này");
            }
            comment.setSenderType("STUDENT");
            comment.setSenderId(student.getStudentId());
            comment.setSenderName(student.getFullName());
        } else {
            // Là nhân viên
            NhanVien staff = nhanVienService.getCurrentStaff();
            if (staff != null) {
                comment.setSenderType(NhanVienService.positionToRole(staff.getPosition()));
                comment.setSenderId(String.valueOf(staff.getStaffId()));
                comment.setSenderName(staff.getFullName());
            } else {
                comment.setSenderType("ADMIN");
                comment.setSenderId("0");
                comment.setSenderName("Quản trị viên");
            }
        }
        
        return toCommentDTO(phanHoiCommentRepository.save(comment));
    }
}
