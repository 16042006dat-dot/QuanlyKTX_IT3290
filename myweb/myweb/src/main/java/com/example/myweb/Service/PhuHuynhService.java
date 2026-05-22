package com.example.myweb.Service;

import com.example.myweb.Entity.PhuHuynh;
import com.example.myweb.Entity.Student;
import com.example.myweb.DTO.*;
import com.example.myweb.Exception.AppException;
import com.example.myweb.Mapper.PhuHuynhMapper;
import com.example.myweb.Repository.PhuHuynhRepository;
import com.example.myweb.Repository.PhuHuynhSpecification;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;

@Service
public class PhuHuynhService {

    private final PhuHuynhRepository phuHuynhRepository;
    private final StudentService studentService;
    private final PhuHuynhMapper phuHuynhMapper;

    public PhuHuynhService(PhuHuynhRepository phuHuynhRepository,
                           StudentService studentService,
                           PhuHuynhMapper phuHuynhMapper) {
        this.phuHuynhRepository = phuHuynhRepository;
        this.studentService = studentService;
        this.phuHuynhMapper = phuHuynhMapper;
    }

    private boolean isAdmin() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null) return false;
        return auth.getAuthorities().stream().anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
    }

    private String mapSortField(String sortBy) {
        if (sortBy == null) return "maPh";
        switch (sortBy) {
            case "maPh": return "maPh";
            case "fullName": return "fullName";
            default: return "maPh";
        }
    }

    public Page<PhuHuynhSummaryDTO> searchAndFilter(PhuHuynhFilterDTO filterDTO) {
        Specification<PhuHuynh> spec = PhuHuynhSpecification.filter(filterDTO);
        String sortBy = mapSortField(filterDTO.getSortBy());
        Sort sort = Sort.by(filterDTO.getSortDir().equalsIgnoreCase("desc") ? Sort.Direction.DESC : Sort.Direction.ASC, sortBy);
        Pageable pageable = PageRequest.of(filterDTO.getPage(), filterDTO.getSize(), sort);
        Page<PhuHuynh> page = phuHuynhRepository.findAll(spec, pageable);
        return page.map(phuHuynhMapper::toSummaryDTO);
    }

    public PhuHuynhDetailDTO getDetail(Integer id) {
        PhuHuynh ph = phuHuynhRepository.findById(id)
                .orElseThrow(() -> new AppException("PHU_HUYNH_NOT_FOUND"));
        return phuHuynhMapper.toDetailDTO(ph);
    }

    @Transactional
    public PhuHuynhDetailDTO create(PhuHuynhCreateDTO createDTO) {
        if (!isAdmin()) {
            throw new AppException("Chỉ admin mới có quyền tạo phụ huynh");
        }

        if (phuHuynhRepository.existsById(createDTO.getMaPh())) {
            throw new AppException("Mã phụ huynh đã tồn tại");
        }

        PhuHuynh ph = phuHuynhMapper.toEntity(createDTO);
        PhuHuynh saved = phuHuynhRepository.save(ph);
        return phuHuynhMapper.toDetailDTO(saved);
    }

    @Transactional
    public PhuHuynhDetailDTO update(Integer id, PhuHuynhCreateDTO updateDTO) {
        if (!isAdmin()) {
            throw new AppException("Chỉ admin mới có quyền cập nhật phụ huynh");
        }

        PhuHuynh ph = phuHuynhRepository.findById(id)
                .orElseThrow(() -> new AppException("PHU_HUYNH_NOT_FOUND"));

        ph.setFullName(updateDTO.getFullName());
        ph.setDiaChi(updateDTO.getDiaChi());
        ph.setNgheNghiep(updateDTO.getNgheNghiep());
        ph.setSoDienThoais(updateDTO.getSoDienThoais());

        PhuHuynh saved = phuHuynhRepository.save(ph);
        return phuHuynhMapper.toDetailDTO(saved);
    }

    @Transactional
    public void delete(Integer id) {
        if (!isAdmin()) {
            throw new AppException("Chỉ admin mới có quyền xóa phụ huynh");
        }

        PhuHuynh ph = phuHuynhRepository.findById(id)
                .orElseThrow(() -> new AppException("PHU_HUYNH_NOT_FOUND"));

        for (Student student : ph.getStudents()) {
            student.setPhuHuynh(null);
            studentService.saveStudent(student);
        }

        phuHuynhRepository.delete(ph);
    }

    // ⭐ THÊM CON
    @Transactional
    public PhuHuynhDetailDTO addStudent(Integer phId, String studentMssv) {
        PhuHuynh ph = phuHuynhRepository.findById(phId)
                .orElseThrow(() -> new AppException("PHU_HUYNH_NOT_FOUND"));
        Student student = studentService.getStudentEntityById(studentMssv);

        if (student.getPhuHuynh() != null) {
            throw new AppException("Sinh viên đã có phụ huynh khác");
        }

        ph.addStudent(student);
        studentService.saveStudent(student);

        return phuHuynhMapper.toDetailDTO(ph);
    }

    // ⭐ GỠ CON
    @Transactional
    public PhuHuynhDetailDTO removeStudent(Integer phId, String studentMssv) {
        PhuHuynh ph = phuHuynhRepository.findById(phId)
                .orElseThrow(() -> new AppException("PHU_HUYNH_NOT_FOUND"));
        Student student = studentService.getStudentEntityById(studentMssv);

        if (student.getPhuHuynh() == null || !student.getPhuHuynh().getMaPh().equals(phId)) {
            throw new AppException("Sinh viên không thuộc phụ huynh này");
        }

        ph.removeStudent(student);
        studentService.saveStudent(student);

        return phuHuynhMapper.toDetailDTO(ph);
    }
}