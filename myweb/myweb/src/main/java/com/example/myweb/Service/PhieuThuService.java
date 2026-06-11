package com.example.myweb.Service;

import com.example.myweb.Entity.PhieuThu;
import com.example.myweb.Entity.Student;
import com.example.myweb.Entity.HoaDon;
import com.example.myweb.DTO.*;
import com.example.myweb.Exception.AppException;
import com.example.myweb.Mapper.PhieuThuMapper;
import org.springframework.context.annotation.Lazy;
import org.springframework.data.jpa.domain.Specification;
import com.example.myweb.Mapper.HoaDonMapper;
import com.example.myweb.Repository.PhieuThuRepository;
import com.example.myweb.Repository.PhieuThuSpecification;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;

@Service
public class PhieuThuService {

    private final PhieuThuRepository phieuThuRepository;
    private final StudentService studentService;
    private final HoaDonService hoaDonService;
    private final PhieuThuMapper phieuThuMapper;
    private final HoaDonMapper hoaDonMapper;
    private final NhanVienService nhanVienService;

    public PhieuThuService(PhieuThuRepository phieuThuRepository,
                           StudentService studentService,
                           HoaDonService hoaDonService,
                           PhieuThuMapper phieuThuMapper,
                           HoaDonMapper hoaDonMapper,
                           @Lazy NhanVienService nhanVienService) {
        this.phieuThuRepository = phieuThuRepository;
        this.studentService = studentService;
        this.hoaDonService = hoaDonService;
        this.phieuThuMapper = phieuThuMapper;
        this.hoaDonMapper = hoaDonMapper;
        this.nhanVienService = nhanVienService;
    }

    private boolean isThuNgan() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null) return false;
        return auth.getAuthorities().stream().anyMatch(a -> a.getAuthority().equals("ROLE_THUNGAN"));
    }

    private boolean isQuanLy() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null) return false;
        return auth.getAuthorities().stream().anyMatch(a -> a.getAuthority().equals("ROLE_QUANLY"));
    }

    private String mapSortField(String sortBy) {
        if (sortBy == null) return "receiptId";

        switch (sortBy) {
            case "receiptId":
                return "receiptId";
            case "amountDue":
                return "amountDue";
            case "status":
                return "status";
            case "paymentDate":
                return "paymentDate";
            case "studentId":
                return "student.studentId";
            case "studentName":
                return "student.fullName";
            case "invoiceId":
                return "invoice.invoiceId";
            default:
                return "receiptId";
        }
    }

    private boolean isAdmin() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null) return false;
        return auth.getAuthorities().stream().anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
    }

    // Thu ngân được xem toàn bộ phiếu thu (chỉ đọc)
    private boolean isFullViewer() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null) return false;
        return auth.getAuthorities().stream().anyMatch(a ->
                a.getAuthority().equals("ROLE_ADMIN") || a.getAuthority().equals("ROLE_THUNGAN"));
    }

    private String getCurrentUsername() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null) return "anonymous";
        return auth.getName();
    }

    public Page<PhieuThuSummaryDTO> searchAndFilter(PhieuThuFilterDTO filterDTO) {
        Specification<PhieuThu> spec = PhieuThuSpecification.filter(filterDTO);

        String sortBy = mapSortField(filterDTO.getSortBy());
        Sort sort = Sort.by(filterDTO.getSortDir().equalsIgnoreCase("desc") ? Sort.Direction.DESC : Sort.Direction.ASC,
                            sortBy);
        Pageable pageable = PageRequest.of(filterDTO.getPage(), filterDTO.getSize(), sort);

        Page<PhieuThu> page;

        if (!isFullViewer() && !isQuanLy()) {
            // Sinh viên: chỉ thấy phiếu thu của chính mình
            String currentUser = getCurrentUsername();
            Student student = studentService.getStudentByUsername(currentUser);
            if (student == null) {
                return Page.empty();
            }
            filterDTO.setStudentId(student.getStudentId());
            spec = PhieuThuSpecification.filter(filterDTO);
            page = phieuThuRepository.findAll(spec, pageable);
        } else if (isThuNgan() || isQuanLy()) {
            // Thu ngân + Quản lý: chỉ thấy phiếu thu thuộc tòa nhà mình
            java.util.List<Integer> buildingIds = nhanVienService.getStaffBuildingIds();
            if (!buildingIds.isEmpty()) {
                Specification<PhieuThu> buildingSpec = (root, query, cb) ->
                        root.get("invoice").get("room").get("building").get("buildingId").in(buildingIds);
                spec = spec.and(buildingSpec);
            }
            page = phieuThuRepository.findAll(spec, pageable);
        } else {
            page = phieuThuRepository.findAll(spec, pageable);
        }

        return page.map(phieuThuMapper::toSummaryDTO);
    }

    public PhieuThuDetailDTO getDetail(Integer id) {
        PhieuThu phieuThu = phieuThuRepository.findById(id)
                .orElseThrow(() -> new AppException("Không tìm thấy phiếu thu"));

        if (!isFullViewer() && !isQuanLy()) {
            String currentUser = getCurrentUsername();
            if (phieuThu.getStudent().getAccount() == null ||
                !phieuThu.getStudent().getAccount().getUsername().equals(currentUser)) {
                throw new AppException("Bạn không có quyền xem phiếu thu này");
            }
        }

        PhieuThuDetailDTO detailDTO = phieuThuMapper.toDetailDTO(phieuThu);

        if (detailDTO != null && phieuThu.getInvoice() != null) {
            HoaDonSummaryDTO invoiceSummary = hoaDonMapper.toSummaryDTO(phieuThu.getInvoice());
            detailDTO.setInvoice(invoiceSummary);
        }

        return detailDTO;
    }

    @Transactional
    public PhieuThuDetailDTO pay(Integer id) {
        PhieuThu phieuThu = phieuThuRepository.findById(id)
                .orElseThrow(() -> new AppException("Không tìm thấy phiếu thu"));

        String currentUser = getCurrentUsername();
        boolean isOwner = phieuThu.getStudent().getAccount() != null &&
                          phieuThu.getStudent().getAccount().getUsername().equals(currentUser);

        if (!isFullViewer() && !isOwner) {
            throw new AppException("Bạn không có quyền thanh toán phiếu thu này");
        }

        if ("PAID".equals(phieuThu.getStatus())) {
            throw new AppException("Phiếu thu đã được thanh toán");
        }
        if ("PENDING_CONFIRM".equals(phieuThu.getStatus())) {
            throw new AppException("Phiếu thu đang chờ thu ngân xác nhận");
        }

        phieuThu.setStatus("PENDING_CONFIRM");
        phieuThu.setPaymentDate(LocalDate.now());

        PhieuThu saved = phieuThuRepository.save(phieuThu);
        return getDetail(saved.getReceiptId());
    }

    @Transactional
    public PhieuThuDetailDTO confirmPayment(Integer id) {
        if (!isFullViewer()) {
            throw new AppException("Bạn không có quyền xác nhận thanh toán");
        }

        PhieuThu phieuThu = phieuThuRepository.findById(id)
                .orElseThrow(() -> new AppException("Không tìm thấy phiếu thu"));

        if (!"PENDING_CONFIRM".equals(phieuThu.getStatus())) {
            throw new AppException("Phiếu thu chưa được sinh viên thanh toán");
        }

        phieuThu.setStatus("PAID");

        HoaDon invoice = phieuThu.getInvoice();
        if (invoice != null) {
            boolean allPaid = invoice.getReceipts().stream()
                    .filter(p -> !p.getReceiptId().equals(id))
                    .allMatch(p -> "PAID".equals(p.getStatus()));

            if (allPaid) {
                invoice.setStatus("PAID");
            }
        }

        PhieuThu saved = phieuThuRepository.save(phieuThu);
        return getDetail(saved.getReceiptId());
    }

    @Transactional
    public PhieuThuDetailDTO create(PhieuThuCreateDTO createDTO) {
        if (!isFullViewer()) {
            throw new AppException("Bạn không có quyền tạo phiếu thu");
        }

        Student student = studentService.getStudentEntityById(createDTO.getStudentId());
        HoaDon invoice = hoaDonService.getHoaDonEntityById(createDTO.getInvoiceId());

        PhieuThu phieuThu = phieuThuMapper.toEntity(createDTO);
        phieuThu.setStudent(student);
        phieuThu.setInvoice(invoice);

        PhieuThu saved = phieuThuRepository.save(phieuThu);
        return getDetail(saved.getReceiptId());
    }

    @Transactional
    public void delete(Integer id) {
        if (!isFullViewer()) {
            throw new AppException("Bạn không có quyền xóa phiếu thu");
        }

        PhieuThu phieuThu = phieuThuRepository.findById(id)
                .orElseThrow(() -> new AppException("Không tìm thấy phiếu thu"));

        phieuThuRepository.delete(phieuThu);
    }
}
