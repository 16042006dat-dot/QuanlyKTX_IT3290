package com.example.myweb.Service;

import com.example.myweb.Entity.Room;
import com.example.myweb.Entity.Student;
import com.example.myweb.DTO.*;
import com.example.myweb.Exception.AppException;
import com.example.myweb.Mapper.RoomMapper;
import com.example.myweb.Repository.*;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.data.domain.Sort;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class RoomService {

    private final RoomRepository repo;
    private final StudentRepository studentRepo;
    private final HopDongRepository hopRepo;
    private final RoomMapper roomMapper;

    public RoomService(RoomRepository repo,
                       StudentRepository studentRepo,
                       HopDongRepository hopRepo,
                       RoomMapper roomMapper) {
        this.repo = repo;
        this.studentRepo = studentRepo;
        this.hopRepo = hopRepo;
        this.roomMapper = roomMapper;
    }

    // ⭐ HÀM ÁNH XẠ SORT FIELD (THÊM VÀO)
    private String mapSortField(String sortBy) {
        if (sortBy == null) return "maPhong";
        
        switch (sortBy) {
            case "maPhong":
                return "maPhong";
            case "tenPhong":
                return "tenPhong";
            case "sucChua":
                return "sucChua";
            case "giaPhong":
                return "giaPhong";
            case "tinhTrang":
                return "tinhTrang";
            case "soLuongSinhVienHienTai":
                return "sucChua";  // ⭐ Ánh xạ sang sucChua (sức chứa)
            default:
                return "maPhong";
        }
    }

    // === PUBLIC METHODS (only DTO) ===

    public List<RoomSummaryDTO> getAllSummaries() {
        return repo.findAll().stream()
                .map(roomMapper::toSummaryDTO)
                .collect(Collectors.toList());
    }

    // ⭐ SỬA METHOD NÀY - THÊM ÁNH XẠ SORT
    public Page<RoomSummaryDTO> searchAndFilter(RoomFilterDTO filterDTO) {
        Specification<Room> spec = RoomSpecification.filter(filterDTO);
        
        // Ánh xạ sort field từ DTO sang Entity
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
        if (repo.existsById(createDTO.getMaPhong())) {
            throw new AppException("ROOM_EXISTS");
        }
        Room room = roomMapper.toEntity(createDTO);
        Room saved = repo.save(room);
        return roomMapper.toDetailDTO(saved);
    }

    @Transactional
    public RoomDetailDTO update(Integer id, RoomCreateDTO updateDTO) {
        Room room = getRoomEntityById(id);
        room.setTenPhong(updateDTO.getTenPhong());
        room.setSucChua(updateDTO.getSucChua());
        room.setGiaPhong(updateDTO.getGiaPhong());
        room.setTinhTrang(updateDTO.getTinhTrang());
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
        hopRepo.deleteAll(r.getHopDongs());
        repo.delete(r);
    }

    @Transactional
    public RoomDetailDTO addStudent(Integer roomId, String studentMssv) {
        Room r = getRoomEntityById(roomId);
        Student s = studentRepo.findById(studentMssv)
                .orElseThrow(() -> new AppException("STUDENT_NOT_FOUND"));

        if (s.getRoom() != null) {
            throw new AppException("STUDENT_HAS_ROOM");
        }
        if (r.getStudents().size() >= r.getSucChua()) {
            throw new AppException("ROOM_FULL");
        }

        s.setRoom(r);
        studentRepo.save(s);
        r = getRoomEntityById(roomId);
        return roomMapper.toDetailDTO(r);
    }

    @Transactional
    public RoomDetailDTO removeStudent(Integer roomId, String studentMssv) {
        Student s = studentRepo.findById(studentMssv)
                .orElseThrow(() -> new AppException("STUDENT_NOT_FOUND"));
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

    // === INTERNAL METHOD ===
    public Room getRoomEntityById(Integer id) {
        return repo.findById(id)
                .orElseThrow(() -> new AppException("ROOM_NOT_FOUND"));
    }

    public List<RoomSummaryDTO> getRoomsWithoutToaNha() {
        return repo.findAll().stream()
                .filter(room -> room.getToaNha() == null)
                .map(roomMapper::toSummaryDTO)
                .collect(Collectors.toList());
    }

    public Room saveRoom(Room room) {
        return repo.save(room);
    }
}