package com.example.myweb.Service;

import com.example.myweb.Entity.Account;
import com.example.myweb.Entity.NhanVien;
import com.example.myweb.Entity.Room;
import com.example.myweb.Entity.Student;
import com.example.myweb.Entity.ToaNha;
import com.example.myweb.DTO.*;
import com.example.myweb.Exception.AppException;
import com.example.myweb.Mapper.RoomMapper;
import com.example.myweb.Repository.*;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.context.annotation.Lazy;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.data.domain.Sort;

import java.util.Collections;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class RoomService {

    private final RoomRepository repo;
    private final StudentRepository studentRepo;
    private final HopDongRepository hopRepo;
    private final RoomMapper roomMapper;
    private final AccountRepository accountRepo;
    private final NhanVienService nhanVienService;

    public RoomService(RoomRepository repo,
                       StudentRepository studentRepo,
                       HopDongRepository hopRepo,
                       RoomMapper roomMapper,
                       AccountRepository accountRepo,
                       @Lazy NhanVienService nhanVienService) {
        this.repo = repo;
        this.studentRepo = studentRepo;
        this.hopRepo = hopRepo;
        this.roomMapper = roomMapper;
        this.accountRepo = accountRepo;
        this.nhanVienService = nhanVienService;
    }

    // Nếu người dùng là QUANLY: trả về danh sách buildingId họ quản lý (có thể rỗng).
    // Nếu không phải QUANLY (vd admin): trả về null = không giới hạn theo tòa.
    private List<Integer> quanLyBuildingIds() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null) return null;
        boolean isQuanLy = auth.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_QUANLY"));
        if (!isQuanLy) return null;
        NhanVien staff = accountRepo.findById(auth.getName())
                .map(Account::getStaff).orElse(null);
        if (staff == null || staff.getBuildings() == null) return Collections.emptyList();
        return staff.getBuildings().stream()
                .map(ToaNha::getBuildingId).collect(Collectors.toList());
    }

    // Nếu người dùng là THUNGAN: trả về danh sách buildingId tòa phụ trách (có thể rỗng).
    // Nếu không phải THUNGAN: trả về null = không giới hạn.
    private List<Integer> thuNganBuildingIds() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null) return null;
        boolean isThuNgan = auth.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_THUNGAN"));
        if (!isThuNgan) return null;
        return nhanVienService.getStaffBuildingIds();
    }

    private String mapSortField(String sortBy) {
        if (sortBy == null) return "roomId";

        switch (sortBy) {
            case "roomId":
                return "roomId";
            case "roomName":
                return "roomName";
            case "capacity":
                return "capacity";
            case "price":
                return "price";
            case "status":
                return "status";
            case "currentStudentCount":
                return "capacity";
            default:
                return "roomId";
        }
    }

    public List<RoomSummaryDTO> getAllSummaries() {
        List<Integer> buildingIds = quanLyBuildingIds();
        return repo.findAll().stream()
                .filter(room -> buildingIds == null
                        || (room.getBuilding() != null && buildingIds.contains(room.getBuilding().getBuildingId())))
                .map(roomMapper::toSummaryDTO)
                .collect(Collectors.toList());
    }

    public Page<RoomSummaryDTO> searchAndFilter(RoomFilterDTO filterDTO) {
        Specification<Room> spec = RoomSpecification.filter(filterDTO);

        // Quản lý chỉ thấy phòng thuộc tòa mình quản lý
        List<Integer> buildingIds = quanLyBuildingIds();
        if (buildingIds != null) {
            if (buildingIds.isEmpty()) {
                return Page.empty(PageRequest.of(filterDTO.getPage(), filterDTO.getSize()));
            }
            Specification<Room> buildingSpec = (root, query, cb) ->
                    root.get("building").get("buildingId").in(buildingIds);
            spec = spec == null ? buildingSpec : spec.and(buildingSpec);
        }

        // Thu ngân chỉ thấy phòng thuộc tòa mình phụ trách (dùng khi tạo hóa đơn)
        List<Integer> thuNganIds = thuNganBuildingIds();
        if (thuNganIds != null) {
            if (thuNganIds.isEmpty()) {
                return Page.empty(PageRequest.of(filterDTO.getPage(), filterDTO.getSize()));
            }
            Specification<Room> buildingSpec = (root, query, cb) ->
                    root.get("building").get("buildingId").in(thuNganIds);
            spec = spec == null ? buildingSpec : spec.and(buildingSpec);
        }

        String sortBy = mapSortField(filterDTO.getSortBy());

        Sort sort = Sort.by(filterDTO.getSortDir().equalsIgnoreCase("desc") ? Sort.Direction.DESC : Sort.Direction.ASC,
                            sortBy);
        Pageable pageable = PageRequest.of(
            filterDTO.getPage(),
            filterDTO.getSize(),
            sort
        );
        Page<Room> roomPage = repo.findAll(spec, pageable);
        return roomPage.map(roomMapper::toSummaryDTO);
    }

    public RoomDetailDTO getDetail(Integer id) {
        Room room = getRoomEntityById(id);
        return roomMapper.toDetailDTO(room);
    }

    @Transactional
    public RoomDetailDTO create(RoomCreateDTO createDTO) {
        Room room = roomMapper.toEntity(createDTO);
        Room saved = repo.save(room);
        return roomMapper.toDetailDTO(saved);
    }

    @Transactional
    public RoomDetailDTO update(Integer id, RoomCreateDTO updateDTO) {
        Room room = getRoomEntityById(id);
        room.setRoomName(updateDTO.getRoomName());
        room.setCapacity(updateDTO.getCapacity());
        room.setPrice(updateDTO.getPrice());
        room.setStatus(updateDTO.getStatus());
        Room updated = repo.save(room);
        return roomMapper.toDetailDTO(updated);
    }

    @Transactional
    public void delete(Integer id) {
        Room r = getRoomEntityById(id);
        List<Student> students = List.copyOf(r.getStudents());
        for (Student s : students) {
            s.setRoom(null);
        }
        studentRepo.saveAll(students);
        hopRepo.deleteAll(r.getContracts());
        repo.delete(r);
    }

    @Transactional
    public RoomDetailDTO addStudent(Integer roomId, String studentId) {
        Room r = getRoomEntityById(roomId);
        Student s = studentRepo.findById(studentId)
                .orElseThrow(() -> new AppException("Không tìm thấy sinh viên"));

        if (s.getRoom() != null) {
            throw new AppException("Sinh viên này đã có phòng ở");
        }
        if (r.getStudents().size() >= r.getCapacity()) {
            throw new AppException("Phòng đã đủ số lượng người");
        }

        s.setRoom(r);
        studentRepo.save(s);
        r = getRoomEntityById(roomId);
        return roomMapper.toDetailDTO(r);
    }

    @Transactional
    public RoomDetailDTO removeStudent(Integer roomId, String studentId) {
        Student s = studentRepo.findById(studentId)
                .orElseThrow(() -> new AppException("Không tìm thấy sinh viên"));
        s.setRoom(null);
        studentRepo.save(s);
        Room r = getRoomEntityById(roomId);
        return roomMapper.toDetailDTO(r);
    }

    public List<RoomSummaryDTO> availableRoomsSummary() {
        return repo.findAvailableRooms().stream()
                .map(roomMapper::toSummaryDTO)
                .collect(Collectors.toList());
    }

    public Room getRoomEntityById(Integer id) {
        return repo.findById(id)
                .orElseThrow(() -> new AppException("Không tìm thấy phòng"));
    }

    public List<RoomSummaryDTO> getRoomsWithoutBuilding() {
        return repo.findAll().stream()
                .filter(room -> room.getBuilding() == null)
                .map(roomMapper::toSummaryDTO)
                .collect(Collectors.toList());
    }

    public Room saveRoom(Room room) {
        return repo.save(room);
    }
}
