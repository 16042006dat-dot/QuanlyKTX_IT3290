package com.example.myweb.Service;

import com.example.myweb.Entity.HoaDon;
import com.example.myweb.Entity.PhieuThu;
import com.example.myweb.Entity.Room;
import com.example.myweb.Entity.Student;
import com.example.myweb.DTO.*;
import com.example.myweb.Exception.AppException;
import com.example.myweb.Mapper.HoaDonMapper;
import com.example.myweb.Mapper.PhieuThuMapper;
import com.example.myweb.Repository.HoaDonRepository;
import com.example.myweb.Repository.HoaDonSpecification;
import com.example.myweb.Repository.PhieuThuRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class HoaDonService {

    private final HoaDonRepository hoaDonRepository;
    private final PhieuThuRepository phieuThuRepository;
    private final RoomService roomService;
    private final StudentService studentService;
    private final HoaDonMapper hoaDonMapper;
    private final PhieuThuMapper phieuThuMapper;

    public HoaDonService(HoaDonRepository hoaDonRepository,
                         PhieuThuRepository phieuThuRepository,
                         RoomService roomService,
                         StudentService studentService,
                         HoaDonMapper hoaDonMapper,
                         PhieuThuMapper phieuThuMapper) {
        this.hoaDonRepository = hoaDonRepository;
        this.phieuThuRepository = phieuThuRepository;
        this.roomService = roomService;
        this.studentService = studentService;
        this.hoaDonMapper = hoaDonMapper;
        this.phieuThuMapper = phieuThuMapper;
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

    // ⭐ HÀM ÁNH XẠ SORT FIELD (THÊM VÀO)
    private String mapSortField(String sortBy) {
        if (sortBy == null) return "maHoaDon";
        
        switch (sortBy) {
            case "maHoaDon":
                return "maHoaDon";
            case "maPhong":
                return "room.maPhong";      // ⭐ Ánh xạ sang room.maPhong
            case "ngayLap":
                return "ngayLap";
            case "soNuoc":
                return "soNuoc";
            case "soDien":
                return "soDien";
            case "trangThaiHoaDon":
                return "trangThaiHoaDon";
            case "tongTien":
                return "maHoaDon";          // ⭐ Không sort được, dùng mặc định
            default:
                return "maHoaDon";
        }
    }

    // Tìm kiếm + phân trang (ĐÃ SỬA)
    public Page<HoaDonSummaryDTO> searchAndFilter(HoaDonFilterDTO filterDTO) {
        Specification<HoaDon> spec = HoaDonSpecification.filter(filterDTO);
        
        // ⭐ ÁNH XẠ SORT FIELD TRƯỚC KHI SORT
        String sortBy = mapSortField(filterDTO.getSortBy());
        
        Sort sort = Sort.by(filterDTO.getSortDir().equalsIgnoreCase("desc") ? Sort.Direction.DESC : Sort.Direction.ASC,
                            sortBy);
        Pageable pageable = PageRequest.of(filterDTO.getPage(), filterDTO.getSize(), sort);
        Page<HoaDon> page = hoaDonRepository.findAll(spec, pageable);
        return page.map(hoaDonMapper::toSummaryDTO);
    }

    // Lấy chi tiết (kiểm tra quyền) - KHÔNG MAP PHIEU THU Ở MAPPER
    public HoaDonDetailDTO getDetail(Integer id) {
        HoaDon hoaDon = hoaDonRepository.findById(id)
                .orElseThrow(() -> new AppException("HOA_DON_NOT_FOUND"));

        if (!isAdmin()) {
            String currentUser = getCurrentUsername();
            boolean isInRoom = hoaDon.getRoom().getStudents().stream()
                    .anyMatch(s -> s.getAccount() != null && s.getAccount().getUsername().equals(currentUser));
            if (!isInRoom) {
                throw new AppException("Bạn không có quyền xem hóa đơn này");
            }
        }

        HoaDonDetailDTO detailDTO = hoaDonMapper.toDetailDTO(hoaDon);
        
        if (detailDTO != null && hoaDon.getPhieuThus() != null) {
            List<PhieuThuSummaryDTO> phieuThuList = hoaDon.getPhieuThus().stream()
                    .map(pt -> phieuThuMapper.toSummaryDTO(pt))
                    .collect(Collectors.toList());
            detailDTO.setPhieuThus(phieuThuList);
        }
        
        return detailDTO;
    }

    // Lấy HoaDon entity (dùng cho service khác)
    public HoaDon getHoaDonEntityById(Integer id) {
        return hoaDonRepository.findById(id)
                .orElseThrow(() -> new AppException("HOA_DON_NOT_FOUND"));
    }

    // Tạo hóa đơn mới
    @Transactional
    public HoaDonDetailDTO create(HoaDonCreateDTO createDTO) {
        Room room = roomService.getRoomEntityById(createDTO.getMaPhong());
        
        HoaDon hoaDon = hoaDonMapper.toEntity(createDTO);
        hoaDon.setRoom(room);
        hoaDon.setTrangThaiHoaDon(createDTO.getTrangThaiHoaDon() != null ? createDTO.getTrangThaiHoaDon() : "PENDING");
        
        double giaNuoc = 15000;
        double giaDien = 3000;
        double tongTienDichVu = (createDTO.getSoNuoc() * giaNuoc) + (createDTO.getSoDien() * giaDien);
        
        List<Student> students = room.getStudents();
        if (students.isEmpty()) {
            throw new AppException("Phòng không có sinh viên, không thể tạo hóa đơn");
        }
        
        double tienMoiSinhVien = tongTienDichVu / students.size();
        
        for (Student student : students) {
            PhieuThu phieuThu = new PhieuThu();
            phieuThu.setStudent(student);
            phieuThu.setHoaDon(hoaDon);
            phieuThu.setSoTienPhaiDong(tienMoiSinhVien + room.getGiaPhong());
            phieuThu.setTrangThaiPhieuThu("PENDING");
            phieuThu.setNgayDong(null);
            hoaDon.addPhieuThu(phieuThu);
        }
        
        HoaDon saved = hoaDonRepository.save(hoaDon);
        return getDetail(saved.getMaHoaDon());
    }

    // Cập nhật hóa đơn (chỉ admin)
    @Transactional
    public HoaDonDetailDTO update(Integer id, HoaDonCreateDTO updateDTO) {
        if (!isAdmin()) {
            throw new AppException("Chỉ admin mới có quyền cập nhật hóa đơn");
        }
        
        HoaDon hoaDon = hoaDonRepository.findById(id)
                .orElseThrow(() -> new AppException("HOA_DON_NOT_FOUND"));
        
        hoaDon.setSoNuoc(updateDTO.getSoNuoc());
        hoaDon.setSoDien(updateDTO.getSoDien());
        hoaDon.setNgayLap(updateDTO.getNgayLap());
        if (updateDTO.getTrangThaiHoaDon() != null) {
            hoaDon.setTrangThaiHoaDon(updateDTO.getTrangThaiHoaDon());
        }
        
        if (updateDTO.getMaPhong() != null && !updateDTO.getMaPhong().equals(hoaDon.getRoom().getMaPhong())) {
            Room newRoom = roomService.getRoomEntityById(updateDTO.getMaPhong());
            hoaDon.setRoom(newRoom);
        }
        
        HoaDon updated = hoaDonRepository.save(hoaDon);
        return getDetail(updated.getMaHoaDon());
    }

    // Xóa hóa đơn (chỉ admin)
    @Transactional
    public void delete(Integer id) {
        if (!isAdmin()) {
            throw new AppException("Chỉ admin mới có quyền xóa hóa đơn");
        }
        
        HoaDon hoaDon = hoaDonRepository.findById(id)
                .orElseThrow(() -> new AppException("HOA_DON_NOT_FOUND"));
        
        phieuThuRepository.deleteAll(hoaDon.getPhieuThus());
        hoaDonRepository.delete(hoaDon);
    }
}