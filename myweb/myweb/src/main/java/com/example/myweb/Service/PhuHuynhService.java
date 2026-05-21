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
        return auth.getAuthorities().stream().anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
    }

    public Page<PhuHuynhSummaryDTO> searchAndFilter(PhuHuynhFilterDTO filterDTO) {
        Specification<PhuHuynh> spec = PhuHuynhSpecification.filter(filterDTO);
        Sort sort = Sort.by(filterDTO.getSortDir().equalsIgnoreCase("desc") ? Sort.Direction.DESC : Sort.Direction.ASC,
                            filterDTO.getSortBy());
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

        PhuHuynh ph = phuHuynhMapper.toEntity(createDTO);

        // Thêm danh sách sinh viên (con)
        List<Student> students = new ArrayList<>();
        for (String mssv : createDTO.getStudentMssvs()) {
            Student student = studentService.getStudentEntityById(mssv);
            
            // Kiểm tra sinh viên đã có phụ huynh chưa
            if (student.getPhuHuynh() != null) {
                throw new AppException("Sinh viên " + mssv + " đã có phụ huynh");
            }
            students.add(student);
        }
        
        ph.setStudents(students);
        for (Student student : students) {
            student.setPhuHuynh(ph);
        }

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

        // Cập nhật danh sách con
        // Xóa quan hệ cũ
        for (Student student : ph.getStudents()) {
            student.setPhuHuynh(null);
        }
        ph.getStudents().clear();

        // Thêm quan hệ mới
        for (String mssv : updateDTO.getStudentMssvs()) {
            Student student = studentService.getStudentEntityById(mssv);
            if (student.getPhuHuynh() != null && !student.getPhuHuynh().getMaPh().equals(id)) {
                throw new AppException("Sinh viên " + mssv + " đã có phụ huynh khác");
            }
            ph.addStudent(student);
        }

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

        // Xóa quan hệ với sinh viên
        for (Student student : ph.getStudents()) {
            student.setPhuHuynh(null);
        }

        phuHuynhRepository.delete(ph);
    }
}