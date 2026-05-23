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

    private String mapSortField(String sortBy) {
        if (sortBy == null) return "maHoaDon";
        
        switch (sortBy) {
            case "maHoaDon": return "maHoaDon";
            case "maPhong": return "room.maPhong";
            case "ngayLap": return "ngayLap";
            case "soNuoc": return "soNuoc";
            case "soDien": return "soDien";
            case "trangThaiHoaDon": return "trangThaiHoaDon";
            case "tongTien": return "maHoaDon";
            default: return "maHoaDon";
        }
    }

    public Page<HoaDonSummaryDTO> searchAndFilter(HoaDonFilterDTO filterDTO) {
        Specification<HoaDon> spec = HoaDonSpecification.filter(filterDTO);
        String sortBy = mapSortField(filterDTO.getSortBy());
        Sort sort = Sort.by(filterDTO.getSortDir().equalsIgnoreCase("desc") ? Sort.Direction.DESC : Sort.Direction.ASC, sortBy);
        Pageable pageable = PageRequest.of(filterDTO.getPage(), filterDTO.getSize(), sort);
        Page<HoaDon> page = hoaDonRepository.findAll(spec, pageable);
        return page.map(hoaDonMapper::toSummaryDTO);
    }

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

    public HoaDon getHoaDonEntityById(Integer id) {
        return hoaDonRepository.findById(id)
                .orElseThrow(() -> new AppException("HOA_DON_NOT_FOUND"));
    }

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

    // ⭐ CẬP NHẬT HÓA ĐƠN - TÍNH LẠI TIỀN KHI SỬA SỐ NƯỚC/ĐIỆN
    @Transactional
    public HoaDonDetailDTO update(Integer id, HoaDonCreateDTO updateDTO) {
        if (!isAdmin()) {
            throw new AppException("Chỉ admin mới có quyền cập nhật hóa đơn");
        }
        
        HoaDon hoaDon = hoaDonRepository.findById(id)
                .orElseThrow(() -> new AppException("HOA_DON_NOT_FOUND"));
        
        // ⭐ KIỂM TRA NẾU ĐÃ THANH TOÁN THÌ KHÔNG CHO SỬA
        if ("PAID".equals(hoaDon.getTrangThaiHoaDon())) {
            throw new AppException("Hóa đơn đã được thanh toán, không thể sửa!");
        }
        
        // Cập nhật số nước, số điện, ngày lập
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
        
        // ⭐ TÍNH LẠI TIỀN CHO TỪNG PHIẾU THU
        double giaNuoc = 15000;
        double giaDien = 3000;
        double tongTienDichVu = (hoaDon.getSoNuoc() * giaNuoc) + (hoaDon.getSoDien() * giaDien);
        
        List<Student> students = hoaDon.getRoom().getStudents();
        if (!students.isEmpty()) {
            double tienMoiSinhVien = tongTienDichVu / students.size();
            
            // Cập nhật từng phiếu thu
            for (PhieuThu phieuThu : hoaDon.getPhieuThus()) {
                // Chỉ cập nhật nếu phiếu thu chưa thanh toán
                if (!"PAID".equals(phieuThu.getTrangThaiPhieuThu())) {
                    phieuThu.setSoTienPhaiDong(tienMoiSinhVien + hoaDon.getRoom().getGiaPhong());
                }
            }
        }
        
        HoaDon updated = hoaDonRepository.save(hoaDon);
        return getDetail(updated.getMaHoaDon());
    }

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