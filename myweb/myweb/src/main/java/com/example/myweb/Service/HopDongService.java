package com.example.myweb.Service;

import com.example.myweb.Entity.Account;
import com.example.myweb.Entity.HopDong;
import com.example.myweb.Entity.NhanVien;
import com.example.myweb.Entity.Room;
import com.example.myweb.Entity.Student;
import com.example.myweb.Entity.ToaNha;
import com.example.myweb.DTO.*;
import com.example.myweb.Exception.AppException;
import com.example.myweb.Mapper.HopDongMapper;
import com.example.myweb.Repository.*;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Collections;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class HopDongService {

    private final HopDongRepository repo;
    private final StudentRepository studentRepo;
    private final RoomRepository roomRepo;
    private final HopDongMapper mapper;
    private final AccountRepository accountRepo;

    public HopDongService(HopDongRepository repo,
                          StudentRepository studentRepo,
                          RoomRepository roomRepo,
                          HopDongMapper mapper,
                          AccountRepository accountRepo) {
        this.repo = repo;
        this.studentRepo = studentRepo;
        this.roomRepo = roomRepo;
        this.mapper = mapper;
        this.accountRepo = accountRepo;
    }

    // QUANLY: danh sách buildingId quản lý (có thể rỗng); không phải QUANLY -> null (không giới hạn)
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

    private String mapSortField(String sortBy) {
        if (sortBy == null) return "contractId";

        switch (sortBy) {
            case "contractId":
                return "contractId";
            case "studentName":
                return "student.fullName";
            case "studentId":
                return "student.studentId";
            case "roomId":
                return "room.roomId";
            case "startDate":
                return "startDate";
            case "endDate":
                return "endDate";
            case "status":
                return "status";
            default:
                return "contractId";
        }
    }

    public List<HopDongSummaryDTO> getAllSummaries() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        String username = auth.getName();
        boolean isAdmin = auth.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));

        List<HopDong> list;
        if (isAdmin) {
            list = repo.findAll();
        } else {
            List<Integer> buildingIds = quanLyBuildingIds();
            if (buildingIds != null) {
                // QUANLY: hợp đồng thuộc các tòa mình quản lý
                list = repo.findAll().stream()
                        .filter(hd -> hd.getRoom() != null && hd.getRoom().getBuilding() != null
                                && buildingIds.contains(hd.getRoom().getBuilding().getBuildingId()))
                        .collect(Collectors.toList());
            } else {
                list = repo.findByStudent_StudentId(username);
            }
        }
        return list.stream().map(mapper::toSummaryDTO).collect(Collectors.toList());
    }

    public Page<HopDongSummaryDTO> searchAndFilter(HopDongFilterDTO filterDTO) {
        Specification<HopDong> spec = HopDongSpecification.filter(filterDTO);

        // Quản lý chỉ thấy hợp đồng thuộc tòa mình quản lý
        List<Integer> buildingIds = quanLyBuildingIds();
        if (buildingIds != null) {
            if (buildingIds.isEmpty()) {
                return Page.empty(PageRequest.of(filterDTO.getPage(), filterDTO.getSize()));
            }
            Specification<HopDong> buildingSpec = (root, query, cb) ->
                    root.get("room").get("building").get("buildingId").in(buildingIds);
            spec = spec == null ? buildingSpec : spec.and(buildingSpec);
        }

        String sortBy = mapSortField(filterDTO.getSortBy());

        Sort sort = Sort.by(filterDTO.getSortDir().equalsIgnoreCase("desc") ? Sort.Direction.DESC : Sort.Direction.ASC,
                sortBy);
        Pageable pageable = PageRequest.of(filterDTO.getPage(), filterDTO.getSize(), sort);
        Page<HopDong> page = repo.findAll(spec, pageable);
        return page.map(mapper::toSummaryDTO);
    }

    public HopDongDetailDTO getDetail(Integer id) {
        HopDong hd = repo.findById(id)
                .orElseThrow(() -> new AppException("HOPDONG_NOT_FOUND"));
        return mapper.toDetailDTO(hd);
    }

    @Transactional
    public HopDongDetailDTO create(HopDongCreateDTO createDTO) {
        if (repo.existsById(createDTO.getContractId())) {
            throw new AppException("HOPDONG_EXISTS");
        }

        Student student = studentRepo.findById(createDTO.getStudentId())
                .orElseThrow(() -> new AppException("STUDENT_NOT_FOUND"));
        Room room = roomRepo.findById(createDTO.getRoomId())
                .orElseThrow(() -> new AppException("ROOM_NOT_FOUND"));

        if (student.getRoom() != null) {
            throw new AppException("USER_HAS_ROOM");
        }
        if (room.getStudents().size() >= room.getCapacity()) {
            throw new AppException("ROOM_FULL");
        }

        student.setRoom(room);
        studentRepo.save(student);

        HopDong hopDong = mapper.toEntity(createDTO);
        hopDong.setStudent(student);
        hopDong.setRoom(room);
        HopDong saved = repo.save(hopDong);
        return mapper.toDetailDTO(saved);
    }

    @Transactional
    public HopDongDetailDTO update(Integer id, HopDongCreateDTO updateDTO) {
        HopDong old = repo.findById(id)
                .orElseThrow(() -> new AppException("HOPDONG_NOT_FOUND"));

        Student newStudent = studentRepo.findById(updateDTO.getStudentId())
                .orElseThrow(() -> new AppException("STUDENT_NOT_FOUND"));
        Room newRoom = roomRepo.findById(updateDTO.getRoomId())
                .orElseThrow(() -> new AppException("ROOM_NOT_FOUND"));

        Student oldStudent = old.getStudent();
        Room oldRoom = old.getRoom();

        if (!oldStudent.getStudentId().equals(newStudent.getStudentId())) {
            oldStudent.setRoom(null);
            studentRepo.save(oldStudent);
            newStudent.setRoom(newRoom);
            studentRepo.save(newStudent);
        } else if (!oldRoom.getRoomId().equals(newRoom.getRoomId())) {
            newStudent.setRoom(newRoom);
            studentRepo.save(newStudent);
        }

        old.setStudent(newStudent);
        old.setRoom(newRoom);
        old.setStartDate(updateDTO.getStartDate());
        old.setEndDate(updateDTO.getEndDate());
        old.setDeposit(updateDTO.getDeposit());
        old.setStatus(updateDTO.getStatus());

        HopDong updated = repo.save(old);
        return mapper.toDetailDTO(updated);
    }

    @Transactional
    public void delete(Integer id) {
        HopDong hd = repo.findById(id)
                .orElseThrow(() -> new AppException("HOPDONG_NOT_FOUND"));
        Student s = hd.getStudent();
        if (s != null) {
            s.setRoom(null);
            studentRepo.save(s);
        }
        repo.delete(hd);
    }
}
