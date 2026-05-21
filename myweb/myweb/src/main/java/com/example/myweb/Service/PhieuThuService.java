package com.example.myweb.Service;

import com.example.myweb.Entity.PhieuThu;
import com.example.myweb.Entity.Student;
import com.example.myweb.Entity.HoaDon;
import com.example.myweb.DTO.*;
import com.example.myweb.Exception.AppException;
import com.example.myweb.Mapper.PhieuThuMapper;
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

    public PhieuThuService(PhieuThuRepository phieuThuRepository,
                           StudentService studentService,
                           HoaDonService hoaDonService,
                           PhieuThuMapper phieuThuMapper,
                           HoaDonMapper hoaDonMapper) {
        this.phieuThuRepository = phieuThuRepository;
        this.studentService = studentService;
        this.hoaDonService = hoaDonService;
        this.phieuThuMapper = phieuThuMapper;
        this.hoaDonMapper = hoaDonMapper;
    }

    // ⭐ HÀM ÁNH XẠ SORT FIELD (THÊM VÀO)
    private String mapSortField(String sortBy) {
        if (sortBy == null) return "maPhieu";
        
        switch (sortBy) {
            case "maPhieu":
                return "maPhieu";
            case "soTienPhaiDong":
                return "soTienPhaiDong";
            case "trangThaiPhieuThu":
                return "trangThaiPhieuThu";
            case "ngayDong":
                return "ngayDong";
            case "studentMssv":
                return "student.mssv";
            case "studentName":
                return "student.name";
            case "maHoaDon":
                return "hoaDon.maHoaDon";  // ⭐ Ánh xạ qua hoaDon
            default:
                return "maPhieu";
        }
    }

    private boolean isAdmin() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null) return false;
        return auth.getAuthorities().stream().anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
    }

    private String getCurrentUsername() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null) return "anonymous";
        return auth.getName();
    }

    // ⭐ SỬA METHOD NÀY - THÊM ÁNH XẠ SORT
    public Page<PhieuThuSummaryDTO> searchAndFilter(PhieuThuFilterDTO filterDTO) {
        Specification<PhieuThu> spec = PhieuThuSpecification.filter(filterDTO);
        
        // Ánh xạ sort field từ DTO sang Entity
        String sortBy = mapSortField(filterDTO.getSortBy());
        
        Sort sort = Sort.by(filterDTO.getSortDir().equalsIgnoreCase("desc") ? Sort.Direction.DESC : Sort.Direction.ASC,
                            sortBy);
        Pageable pageable = PageRequest.of(filterDTO.getPage(), filterDTO.getSize(), sort);
        
        Page<PhieuThu> page;
        
        if (!isAdmin()) {
            // User chỉ xem phiếu thu của chính mình
            String currentUser = getCurrentUsername();
            Student student = studentService.getStudentByUsername(currentUser);
            if (student == null) {
                return Page.empty();
            }
            filterDTO.setStudentMssv(student.getMssv());
            spec = PhieuThuSpecification.filter(filterDTO);
            page = phieuThuRepository.findAll(spec, pageable);
        } else {
            page = phieuThuRepository.findAll(spec, pageable);
        }
        
        return page.map(phieuThuMapper::toSummaryDTO);
    }

    // Lấy chi tiết phiếu thu
    public PhieuThuDetailDTO getDetail(Integer id) {
        PhieuThu phieuThu = phieuThuRepository.findById(id)
                .orElseThrow(() -> new AppException("PHIEU_THU_NOT_FOUND"));
        
        if (!isAdmin()) {
            String currentUser = getCurrentUsername();
            if (phieuThu.getStudent().getAccount() == null || 
                !phieuThu.getStudent().getAccount().getUsername().equals(currentUser)) {
                throw new AppException("Bạn không có quyền xem phiếu thu này");
            }
        }
        
        PhieuThuDetailDTO detailDTO = phieuThuMapper.toDetailDTO(phieuThu);
        
        if (detailDTO != null && phieuThu.getHoaDon() != null) {
            HoaDonSummaryDTO hoaDonSummary = hoaDonMapper.toSummaryDTO(phieuThu.getHoaDon());
            detailDTO.setHoaDon(hoaDonSummary);
        }
        
        return detailDTO;
    }

    // Thanh toán phiếu thu
    @Transactional
    public PhieuThuDetailDTO pay(Integer id) {
        PhieuThu phieuThu = phieuThuRepository.findById(id)
                .orElseThrow(() -> new AppException("PHIEU_THU_NOT_FOUND"));
        
        String currentUser = getCurrentUsername();
        boolean isOwner = phieuThu.getStudent().getAccount() != null && 
                          phieuThu.getStudent().getAccount().getUsername().equals(currentUser);
        
        if (!isAdmin() && !isOwner) {
            throw new AppException("Bạn không có quyền thanh toán phiếu thu này");
        }
        
        if ("PAID".equals(phieuThu.getTrangThaiPhieuThu())) {
            throw new AppException("Phiếu thu đã được thanh toán");
        }
        
        phieuThu.setTrangThaiPhieuThu("PAID");
        phieuThu.setNgayDong(LocalDate.now());
        
        HoaDon hoaDon = phieuThu.getHoaDon();
        if (hoaDon != null) {
            boolean allPaid = hoaDon.getPhieuThus().stream()
                    .allMatch(p -> "PAID".equals(p.getTrangThaiPhieuThu()));
            
            if (allPaid) {
                hoaDon.setTrangThaiHoaDon("PAID");
            }
        }
        
        PhieuThu saved = phieuThuRepository.save(phieuThu);
        return getDetail(saved.getMaPhieu());
    }

    // Admin tạo phiếu thu thủ công
    @Transactional
    public PhieuThuDetailDTO create(PhieuThuCreateDTO createDTO) {
        if (!isAdmin()) {
            throw new AppException("Chỉ admin mới có quyền tạo phiếu thu");
        }
        
        Student student = studentService.getStudentEntityById(createDTO.getStudentMssv());
        HoaDon hoaDon = hoaDonService.getHoaDonEntityById(createDTO.getMaHoaDon());
        
        PhieuThu phieuThu = phieuThuMapper.toEntity(createDTO);
        phieuThu.setStudent(student);
        phieuThu.setHoaDon(hoaDon);
        
        PhieuThu saved = phieuThuRepository.save(phieuThu);
        return getDetail(saved.getMaPhieu());
    }

    // Admin xóa phiếu thu
    @Transactional
    public void delete(Integer id) {
        if (!isAdmin()) {
            throw new AppException("Chỉ admin mới có quyền xóa phiếu thu");
        }
        
        PhieuThu phieuThu = phieuThuRepository.findById(id)
                .orElseThrow(() -> new AppException("PHIEU_THU_NOT_FOUND"));
        
        phieuThuRepository.delete(phieuThu);
    }
}