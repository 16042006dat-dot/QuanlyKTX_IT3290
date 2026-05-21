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
    private final PhieuThuMapper phieuThuMapper;  // ⭐ THÊM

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

    // Tìm kiếm + phân trang
    public Page<HoaDonSummaryDTO> searchAndFilter(HoaDonFilterDTO filterDTO) {
        Specification<HoaDon> spec = HoaDonSpecification.filter(filterDTO);
        Sort sort = Sort.by(filterDTO.getSortDir().equalsIgnoreCase("desc") ? Sort.Direction.DESC : Sort.Direction.ASC,
                            filterDTO.getSortBy());
        Pageable pageable = PageRequest.of(filterDTO.getPage(), filterDTO.getSize(), sort);
        Page<HoaDon> page = hoaDonRepository.findAll(spec, pageable);
        return page.map(hoaDonMapper::toSummaryDTO);
    }

    // Lấy chi tiết (kiểm tra quyền) - KHÔNG MAP PHIEU THU Ở MAPPER
    public HoaDonDetailDTO getDetail(Integer id) {
        HoaDon hoaDon = hoaDonRepository.findById(id)
                .orElseThrow(() -> new AppException("HOA_DON_NOT_FOUND"));

        // Nếu không phải admin, chỉ xem hóa đơn của phòng mình ở
        if (!isAdmin()) {
            String currentUser = getCurrentUsername();
            boolean isInRoom = hoaDon.getRoom().getStudents().stream()
                    .anyMatch(s -> s.getAccount() != null && s.getAccount().getUsername().equals(currentUser));
            if (!isInRoom) {
                throw new AppException("Bạn không có quyền xem hóa đơn này");
            }
        }

        HoaDonDetailDTO detailDTO = hoaDonMapper.toDetailDTO(hoaDon);
        
        // ⭐ TỰ TAY MAP DANH SÁCH PHIẾU THU (tránh circular reference)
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

    // Tạo hóa đơn mới - TỰ ĐỘNG TẠO PHIẾU THU CHO TỪNG SINH VIÊN
    @Transactional
    public HoaDonDetailDTO create(HoaDonCreateDTO createDTO) {
        // Lấy phòng
        Room room = roomService.getRoomEntityById(createDTO.getMaPhong());
        
        // Tạo hóa đơn
        HoaDon hoaDon = hoaDonMapper.toEntity(createDTO);
        hoaDon.setRoom(room);
        hoaDon.setTrangThaiHoaDon(createDTO.getTrangThaiHoaDon() != null ? createDTO.getTrangThaiHoaDon() : "PENDING");
        
        // Tính toán chi phí
        double giaNuoc = 15000; // 15k/m3
        double giaDien = 3000;  // 3k/kWh
        double tongTienDichVu = (createDTO.getSoNuoc() * giaNuoc) + (createDTO.getSoDien() * giaDien);
        
        // Lấy danh sách sinh viên trong phòng
        List<Student> students = room.getStudents();
        if (students.isEmpty()) {
            throw new AppException("Phòng không có sinh viên, không thể tạo hóa đơn");
        }
        
        // Chia đều chi phí dịch vụ cho các sinh viên
        double tienMoiSinhVien = tongTienDichVu / students.size();
        
        // Tạo phiếu thu cho từng sinh viên
        for (Student student : students) {
            PhieuThu phieuThu = new PhieuThu();
            phieuThu.setStudent(student);
            phieuThu.setHoaDon(hoaDon);
            phieuThu.setSoTienPhaiDong(tienMoiSinhVien + room.getGiaPhong()); // Tiền phòng + tiền dịch vụ
            phieuThu.setTrangThaiPhieuThu("PENDING");
            phieuThu.setNgayDong(null);
            hoaDon.addPhieuThu(phieuThu);
        }
        
        HoaDon saved = hoaDonRepository.save(hoaDon);
        return getDetail(saved.getMaHoaDon());  // Gọi lại để có cả danh sách phiếu thu
    }

    // Cập nhật hóa đơn (chỉ admin)
    @Transactional
    public HoaDonDetailDTO update(Integer id, HoaDonCreateDTO updateDTO) {
        if (!isAdmin()) {
            throw new AppException("Chỉ admin mới có quyền cập nhật hóa đơn");
        }
        
        HoaDon hoaDon = hoaDonRepository.findById(id)
                .orElseThrow(() -> new AppException("HOA_DON_NOT_FOUND"));
        
        // Cập nhật các field
        hoaDon.setSoNuoc(updateDTO.getSoNuoc());
        hoaDon.setSoDien(updateDTO.getSoDien());
        hoaDon.setNgayLap(updateDTO.getNgayLap());
        if (updateDTO.getTrangThaiHoaDon() != null) {
            hoaDon.setTrangThaiHoaDon(updateDTO.getTrangThaiHoaDon());
        }
        
        // Cập nhật phòng nếu thay đổi
        if (updateDTO.getMaPhong() != null && !updateDTO.getMaPhong().equals(hoaDon.getRoom().getMaPhong())) {
            Room newRoom = roomService.getRoomEntityById(updateDTO.getMaPhong());
            hoaDon.setRoom(newRoom);
        }
        
        // Recalculate phieu thu if needed
        // (Có thể thêm logic tính lại tiền cho phiếu thu)
        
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
        
        // Xóa tất cả phiếu thu liên quan trước
        phieuThuRepository.deleteAll(hoaDon.getPhieuThus());
        
        // Xóa hóa đơn
        hoaDonRepository.delete(hoaDon);
    }
}