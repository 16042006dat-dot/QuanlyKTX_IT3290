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
import org.springframework.context.annotation.Lazy;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.beans.factory.annotation.Autowired;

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
    private final NhanVienService nhanVienService;
    @Autowired private PermissionService perm;

    public HoaDonService(HoaDonRepository hoaDonRepository,
                         PhieuThuRepository phieuThuRepository,
                         RoomService roomService,
                         StudentService studentService,
                         HoaDonMapper hoaDonMapper,
                         PhieuThuMapper phieuThuMapper,
                         @Lazy NhanVienService nhanVienService) {
        this.hoaDonRepository = hoaDonRepository;
        this.phieuThuRepository = phieuThuRepository;
        this.roomService = roomService;
        this.studentService = studentService;
        this.hoaDonMapper = hoaDonMapper;
        this.phieuThuMapper = phieuThuMapper;
        this.nhanVienService = nhanVienService;
    }

    private boolean isStaffViewer() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null) return false;
        return auth.getAuthorities().stream().anyMatch(a ->
                a.getAuthority().equals("ROLE_ADMIN") ||
                a.getAuthority().equals("ROLE_THUNGAN") ||
                a.getAuthority().equals("ROLE_QUANLY"));
    }

    private String getCurrentUsername() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null) return "anonymous";
        return auth.getName();
    }

    private String mapSortField(String sortBy) {
        if (sortBy == null) return "invoiceId";

        switch (sortBy) {
            case "invoiceId": return "invoiceId";
            case "roomId": return "room.roomId";
            case "issueDate": return "issueDate";
            case "waterUsage": return "waterUsage";
            case "electricityUsage": return "electricityUsage";
            case "status": return "status";
            case "totalAmount": return "invoiceId";
            default: return "invoiceId";
        }
    }

    public Page<HoaDonSummaryDTO> searchAndFilter(HoaDonFilterDTO filterDTO) {
        Specification<HoaDon> spec = HoaDonSpecification.filter(filterDTO);

        // THUNGAN + QUANLY: chỉ thấy hóa đơn của tòa nhà mình phụ trách
        Authentication _auth = SecurityContextHolder.getContext().getAuthentication();
        boolean isScopedStaff = _auth != null && _auth.getAuthorities().stream().anyMatch(a ->
                a.getAuthority().equals("ROLE_THUNGAN") || a.getAuthority().equals("ROLE_QUANLY"));
        if (isScopedStaff) {
            List<Integer> buildingIds = nhanVienService.getStaffBuildingIds();
            if (!buildingIds.isEmpty()) {
                Specification<HoaDon> buildingSpec = (root, query, cb) ->
                        root.get("room").get("building").get("buildingId").in(buildingIds);
                spec = spec.and(buildingSpec);
            }
        }

        String sortBy = mapSortField(filterDTO.getSortBy());
        Sort sort = Sort.by(filterDTO.getSortDir().equalsIgnoreCase("desc") ? Sort.Direction.DESC : Sort.Direction.ASC, sortBy);
        Pageable pageable = PageRequest.of(filterDTO.getPage(), filterDTO.getSize(), sort);
        Page<HoaDon> page = hoaDonRepository.findAll(spec, pageable);
        return page.map(hoaDonMapper::toSummaryDTO);
    }

    public HoaDonDetailDTO getDetail(Integer id) {
        HoaDon hoaDon = hoaDonRepository.findById(id)
                .orElseThrow(() -> new AppException("Không tìm thấy hóa đơn"));

        if (!isStaffViewer()) {
            String currentUser = getCurrentUsername();
            boolean isInRoom = hoaDon.getRoom().getStudents().stream()
                    .anyMatch(s -> s.getAccount() != null && s.getAccount().getUsername().equals(currentUser));
            if (!isInRoom) {
                throw new AppException("Bạn không có quyền xem hóa đơn này");
            }
        }

        HoaDonDetailDTO detailDTO = hoaDonMapper.toDetailDTO(hoaDon);

        if (detailDTO != null && hoaDon.getReceipts() != null) {
            List<PhieuThuSummaryDTO> receiptList = hoaDon.getReceipts().stream()
                    .map(pt -> phieuThuMapper.toSummaryDTO(pt))
                    .collect(Collectors.toList());
            detailDTO.setReceipts(receiptList);
        }

        return detailDTO;
    }

    public HoaDon getHoaDonEntityById(Integer id) {
        return hoaDonRepository.findById(id)
                .orElseThrow(() -> new AppException("Không tìm thấy hóa đơn"));
    }

    @Transactional
    public HoaDonDetailDTO create(HoaDonCreateDTO createDTO) {
        perm.require("INVOICE_CREATE");
        Room room = roomService.getRoomEntityById(createDTO.getRoomId());

        HoaDon hoaDon = hoaDonMapper.toEntity(createDTO);
        hoaDon.setRoom(room);
        hoaDon.setStatus(createDTO.getStatus() != null ? createDTO.getStatus() : "PENDING");

        double waterPrice = 15000;
        double electricityPrice = 3000;
        double totalServiceFee = (createDTO.getWaterUsage() * waterPrice) + (createDTO.getElectricityUsage() * electricityPrice);

        List<Student> students = room.getStudents();
        if (students.isEmpty()) {
            throw new AppException("Phòng không có sinh viên, không thể tạo hóa đơn");
        }

        double feePerStudent = totalServiceFee / students.size();

        for (Student student : students) {
            PhieuThu receipt = new PhieuThu();
            receipt.setStudent(student);
            receipt.setInvoice(hoaDon);
            receipt.setAmountDue(feePerStudent + room.getPrice());
            receipt.setStatus("PENDING");
            receipt.setPaymentDate(null);
            hoaDon.addReceipt(receipt);
        }

        HoaDon saved = hoaDonRepository.save(hoaDon);
        return getDetail(saved.getInvoiceId());
    }

    @Transactional
    public HoaDonDetailDTO update(Integer id, HoaDonCreateDTO updateDTO) {
        perm.require("INVOICE_UPDATE");
        HoaDon hoaDon = hoaDonRepository.findById(id)
                .orElseThrow(() -> new AppException("Không tìm thấy hóa đơn"));

        if ("PAID".equals(hoaDon.getStatus())) {
            throw new AppException("Hóa đơn đã được thanh toán, không thể sửa!");
        }

        hoaDon.setWaterUsage(updateDTO.getWaterUsage());
        hoaDon.setElectricityUsage(updateDTO.getElectricityUsage());
        hoaDon.setIssueDate(updateDTO.getIssueDate());
        if (updateDTO.getStatus() != null) {
            hoaDon.setStatus(updateDTO.getStatus());
        }

        if (updateDTO.getRoomId() != null && !updateDTO.getRoomId().equals(hoaDon.getRoom().getRoomId())) {
            Room newRoom = roomService.getRoomEntityById(updateDTO.getRoomId());
            hoaDon.setRoom(newRoom);
        }

        double waterPrice = 15000;
        double electricityPrice = 3000;
        double totalServiceFee = (hoaDon.getWaterUsage() * waterPrice) + (hoaDon.getElectricityUsage() * electricityPrice);

        List<Student> students = hoaDon.getRoom().getStudents();
        if (!students.isEmpty()) {
            double feePerStudent = totalServiceFee / students.size();

            for (PhieuThu receipt : hoaDon.getReceipts()) {
                if (!"PAID".equals(receipt.getStatus())) {
                    receipt.setAmountDue(feePerStudent + hoaDon.getRoom().getPrice());
                }
            }
        }

        HoaDon updated = hoaDonRepository.save(hoaDon);
        return getDetail(updated.getInvoiceId());
    }

    @Transactional
    public void delete(Integer id) {
        perm.require("INVOICE_DELETE");
        HoaDon hoaDon = hoaDonRepository.findById(id)
                .orElseThrow(() -> new AppException("Không tìm thấy hóa đơn"));

        phieuThuRepository.deleteAll(hoaDon.getReceipts());
        hoaDonRepository.delete(hoaDon);
    }

    @Transactional
    public int generateBulkInvoices() {
        perm.require("INVOICE_CREATE");

        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        boolean isScopedStaff = auth != null && auth.getAuthorities().stream().anyMatch(a ->
                a.getAuthority().equals("ROLE_THUNGAN") || a.getAuthority().equals("ROLE_QUANLY"));

        List<Integer> buildingIds = null;
        if (isScopedStaff) {
            buildingIds = nhanVienService.getStaffBuildingIds();
            if (buildingIds == null || buildingIds.isEmpty()) return 0;
        }

        List<Room> allRooms = roomService.getAllRooms();
        int count = 0;
        java.time.LocalDate today = java.time.LocalDate.now();
        int currentMonth = today.getMonthValue();
        int currentYear = today.getYear();

        List<HoaDon> allInvoicesThisMonth = hoaDonRepository.findAll().stream()
                .filter(hd -> hd.getIssueDate() != null && 
                              hd.getIssueDate().getMonthValue() == currentMonth &&
                              hd.getIssueDate().getYear() == currentYear)
                .collect(Collectors.toList());

        for (Room r : allRooms) {
            if (r.getStudents().isEmpty()) continue;
            
            if (isScopedStaff) {
                if (r.getBuilding() == null || !buildingIds.contains(r.getBuilding().getBuildingId())) {
                    continue;
                }
            }

            boolean exists = allInvoicesThisMonth.stream()
                .anyMatch(hd -> hd.getRoom().getRoomId().equals(r.getRoomId()));

            if (exists) continue;

            HoaDonCreateDTO dto = new HoaDonCreateDTO();
            dto.setRoomId(r.getRoomId());
            dto.setWaterUsage(0.0);
            dto.setElectricityUsage(0.0);
            dto.setIssueDate(today);
            dto.setStatus("PENDING");

            create(dto);
            count++;
        }
        return count;
    }
}
