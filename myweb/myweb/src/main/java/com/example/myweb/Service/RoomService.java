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
        return repo.findAll().stream()
                .map(roomMapper::toSummaryDTO)
                .collect(Collectors.toList());
    }

    public Page<RoomSummaryDTO> searchAndFilter(RoomFilterDTO filterDTO) {
        Specification<Room> spec = RoomSpecification.filter(filterDTO);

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
        if (repo.existsById(createDTO.getRoomId())) {
            throw new AppException("ROOM_EXISTS");
        }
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
                .orElseThrow(() -> new AppException("STUDENT_NOT_FOUND"));

        if (s.getRoom() != null) {
            throw new AppException("STUDENT_HAS_ROOM");
        }
        if (r.getStudents().size() >= r.getCapacity()) {
            throw new AppException("ROOM_FULL");
        }

        s.setRoom(r);
        studentRepo.save(s);
        r = getRoomEntityById(roomId);
        return roomMapper.toDetailDTO(r);
    }

    @Transactional
    public RoomDetailDTO removeStudent(Integer roomId, String studentId) {
        Student s = studentRepo.findById(studentId)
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

    public Room getRoomEntityById(Integer id) {
        return repo.findById(id)
                .orElseThrow(() -> new AppException("ROOM_NOT_FOUND"));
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
