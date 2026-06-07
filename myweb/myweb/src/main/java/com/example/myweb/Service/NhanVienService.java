package com.example.myweb.Service;

import com.example.myweb.Entity.Account;
import com.example.myweb.Entity.NhanVien;
import com.example.myweb.Entity.ToaNha;
import com.example.myweb.DTO.*;
import com.example.myweb.Exception.AppException;
import com.example.myweb.Mapper.NhanVienMapper;
import com.example.myweb.Repository.AccountRepository;
import com.example.myweb.Repository.NhanVienRepository;
import com.example.myweb.Repository.NhanVienSpecification;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.context.annotation.Lazy;

@Service
public class NhanVienService {

    private final NhanVienRepository nhanVienRepository;
    private final ToaNhaService toaNhaService;
    private final NhanVienMapper nhanVienMapper;
    private final AccountRepository accountRepository;

    public NhanVienService(NhanVienRepository nhanVienRepository,
                           @Lazy ToaNhaService toaNhaService,
                           NhanVienMapper nhanVienMapper,
                           AccountRepository accountRepository) {
        this.nhanVienRepository = nhanVienRepository;
        this.toaNhaService = toaNhaService;
        this.nhanVienMapper = nhanVienMapper;
        this.accountRepository = accountRepository;
    }

    private boolean isAdmin() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        return auth.getAuthorities().stream().anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
    }

    private String getCurrentUsername() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null) return "anonymous";
        return auth.getName();
    }

    // Nhân viên đang đăng nhập (null nếu tài khoản không phải nhân viên)
    public NhanVien getCurrentStaff() {
        return accountRepository.findById(getCurrentUsername())
                .map(Account::getStaff)
                .orElse(null);
    }

    // Map chức vụ -> role đăng nhập
    public static String positionToRole(String position) {
        if (position == null) return null;
        switch (position.trim()) {
            case "Quản lý":    return "QUANLY";
            case "Bảo vệ":     return "BAOVE";
            case "Vệ sinh":    return "VESINH";
            case "Bảo dưỡng":  return "BAODUONG";
            case "Thu ngân":   return "THUNGAN";
            default:            return null;
        }
    }

    // Admin tạo tài khoản đăng nhập cho nhân viên
    @Transactional
    public void createAccount(Integer staffId, String username, String password) {
        if (!isAdmin()) {
            throw new AppException("Chỉ admin mới có quyền tạo tài khoản");
        }
        if (username == null || username.isBlank()) {
            throw new AppException("Tên đăng nhập không được để trống");
        }
        if (password == null || password.length() < 6) {
            throw new AppException("Mật khẩu phải có ít nhất 6 ký tự");
        }

        NhanVien nv = nhanVienRepository.findById(staffId)
                .orElseThrow(() -> new AppException("Không tìm thấy nhân viên"));

        String role = positionToRole(nv.getPosition());
        if (role == null) {
            throw new AppException("Chức vụ \"" + nv.getPosition() + "\" không có quyền đăng nhập. "
                    + "Chỉ Quản lý, Bảo vệ, Vệ sinh, Bảo dưỡng, Thu ngân mới được tạo tài khoản.");
        }

        if (accountRepository.existsById(username)) {
            throw new AppException("Tên đăng nhập đã được sử dụng");
        }
        if (nv.getAccount() != null) {
            throw new AppException("Nhân viên này đã có tài khoản đăng nhập");
        }

        Account account = new Account();
        account.setUsername(username);
        account.setPassword(password);
        account.setRole(role);
        account.setStaff(nv);
        accountRepository.save(account);
    }

    private String mapSortField(String sortBy) {
        if (sortBy == null) return "staffId";
        switch (sortBy) {
            case "staffId": return "staffId";
            case "fullName": return "fullName";
            case "position": return "position";
            case "subordinateCount": return "staffId";
            case "managedBuildingCount": return "staffId";
            default: return "staffId";
        }
    }

    public Page<NhanVienSummaryDTO> searchAndFilter(NhanVienFilterDTO filterDTO) {
        Specification<NhanVien> spec = NhanVienSpecification.filter(filterDTO);

        // Quản lý chỉ thấy nhân viên cấp dưới của mình
        if (!isAdmin()) {
            NhanVien me = getCurrentStaff();
            if (me == null) {
                return Page.empty(PageRequest.of(filterDTO.getPage(), filterDTO.getSize()));
            }
            Integer myId = me.getStaffId();
            Specification<NhanVien> subSpec = (root, query, cb) ->
                    cb.equal(root.get("supervisor").get("staffId"), myId);
            spec = spec == null ? subSpec : spec.and(subSpec);
        }

        String sortBy = mapSortField(filterDTO.getSortBy());
        Sort sort = Sort.by(filterDTO.getSortDir().equalsIgnoreCase("desc") ? Sort.Direction.DESC : Sort.Direction.ASC, sortBy);
        Pageable pageable = PageRequest.of(filterDTO.getPage(), filterDTO.getSize(), sort);
        Page<NhanVien> page = nhanVienRepository.findAll(spec, pageable);
        return page.map(nhanVienMapper::toSummaryDTO);
    }

    public NhanVienDetailDTO getDetail(Integer id) {
        NhanVien nv = nhanVienRepository.findById(id)
                .orElseThrow(() -> new AppException("Không tìm thấy nhân viên"));
        return nhanVienMapper.toDetailDTO(nv);
    }

    public NhanVien getNhanVienEntityById(Integer id) {
        return nhanVienRepository.findById(id)
                .orElseThrow(() -> new AppException("Không tìm thấy nhân viên"));
    }

    @Transactional
    public NhanVienDetailDTO create(NhanVienCreateDTO createDTO) {
        NhanVien nv = nhanVienMapper.toEntity(createDTO);

        if (createDTO.getSupervisorId() != null) {
            NhanVien supervisor = nhanVienRepository.findById(createDTO.getSupervisorId())
                    .orElseThrow(() -> new AppException("Không tìm thấy nhân viên cấp trên"));
            nv.setSupervisor(supervisor);
        }

        NhanVien saved = nhanVienRepository.save(nv);

        if (createDTO.getBuildingIds() != null && !createDTO.getBuildingIds().isEmpty()) {
            for (Integer buildingId : createDTO.getBuildingIds()) {
                addBuilding(saved.getStaffId(), buildingId);
            }
        }

        // Tự tạo tài khoản ngay nếu username + password được cung cấp
        if (createDTO.getUsername() != null && !createDTO.getUsername().isBlank()
                && createDTO.getPassword() != null && !createDTO.getPassword().isBlank()) {
            createAccount(saved.getStaffId(), createDTO.getUsername(), createDTO.getPassword());
        }

        return nhanVienMapper.toDetailDTO(saved);
    }

    @Transactional
    public NhanVienDetailDTO update(Integer id, NhanVienUpdateDTO updateDTO) {
        if (!isAdmin()) {
            throw new AppException("Chỉ admin mới có quyền cập nhật");
        }

        NhanVien nv = nhanVienRepository.findById(id)
                .orElseThrow(() -> new AppException("Không tìm thấy nhân viên"));

        if (updateDTO.getFullName() != null) nv.setFullName(updateDTO.getFullName());
        if (updateDTO.getPosition() != null) nv.setPosition(updateDTO.getPosition());
        if (updateDTO.getPhoneNumbers() != null) nv.setPhoneNumbers(updateDTO.getPhoneNumbers());

        if (updateDTO.getSupervisorId() != null) {
            NhanVien supervisor = nhanVienRepository.findById(updateDTO.getSupervisorId())
                    .orElseThrow(() -> new AppException("Không tìm thấy nhân viên cấp trên"));
            nv.setSupervisor(supervisor);
        } else {
            nv.setSupervisor(null);
        }

        NhanVien saved = nhanVienRepository.save(nv);
        return nhanVienMapper.toDetailDTO(saved);
    }

    @Transactional
    public void delete(Integer id) {
        if (!isAdmin()) {
            throw new AppException("Chỉ admin mới có quyền xóa");
        }

        NhanVien nv = nhanVienRepository.findById(id)
                .orElseThrow(() -> new AppException("Không tìm thấy nhân viên"));

        for (NhanVien sub : nv.getSubordinates()) {
            sub.setSupervisor(null);
            nhanVienRepository.save(sub);
        }

        for (ToaNha building : nv.getBuildings()) {
            building.setManager(null);
            toaNhaService.saveToaNha(building);
        }

        nhanVienRepository.delete(nv);
    }

    @Transactional
    public NhanVienDetailDTO addSubordinate(Integer managerId, Integer subordinateId) {
        if (!isAdmin()) {
            NhanVien me = getCurrentStaff();
            if (me == null || !me.getStaffId().equals(managerId)) {
                throw new AppException("Bạn chỉ có thể quản lý nhân viên dưới quyền mình");
            }
        }
        NhanVien manager = nhanVienRepository.findById(managerId)
                .orElseThrow(() -> new AppException("Không tìm thấy quản lý"));
        NhanVien subordinate = nhanVienRepository.findById(subordinateId)
                .orElseThrow(() -> new AppException("Không tìm thấy nhân viên cấp dưới"));

        if (subordinate.getSupervisor() != null) {
            throw new AppException("Nhân viên này đã có cấp trên");
        }

        manager.addSubordinate(subordinate);
        nhanVienRepository.save(subordinate);
        nhanVienRepository.save(manager);

        return nhanVienMapper.toDetailDTO(manager);
    }

    @Transactional
    public NhanVienDetailDTO removeSubordinate(Integer managerId, Integer subordinateId) {
        if (!isAdmin()) {
            NhanVien me = getCurrentStaff();
            if (me == null || !me.getStaffId().equals(managerId)) {
                throw new AppException("Bạn chỉ có thể quản lý nhân viên dưới quyền mình");
            }
        }
        NhanVien manager = nhanVienRepository.findById(managerId)
                .orElseThrow(() -> new AppException("Không tìm thấy quản lý"));
        NhanVien subordinate = nhanVienRepository.findById(subordinateId)
                .orElseThrow(() -> new AppException("Không tìm thấy nhân viên cấp dưới"));

        if (subordinate.getSupervisor() == null || !subordinate.getSupervisor().getStaffId().equals(managerId)) {
            throw new AppException("Nhân viên này không phải cấp dưới của bạn");
        }

        subordinate.setSupervisor(null);
        nhanVienRepository.save(subordinate);

        return nhanVienMapper.toDetailDTO(manager);
    }

    @Transactional
    public NhanVienDetailDTO addBuilding(Integer staffId, Integer buildingId) {
        NhanVien nv = nhanVienRepository.findById(staffId)
                .orElseThrow(() -> new AppException("Không tìm thấy nhân viên"));
        ToaNha building = toaNhaService.getToaNhaEntityById(buildingId);

        if (building.getManager() != null) {
            throw new AppException("Tòa nhà này đã có người quản lý");
        }

        nv.addBuilding(building);
        toaNhaService.saveToaNha(building);
        nhanVienRepository.save(nv);

        return nhanVienMapper.toDetailDTO(nv);
    }

    @Transactional
    public NhanVienDetailDTO removeBuilding(Integer staffId, Integer buildingId) {
        NhanVien nv = nhanVienRepository.findById(staffId)
                .orElseThrow(() -> new AppException("Không tìm thấy nhân viên"));
        ToaNha building = toaNhaService.getToaNhaEntityById(buildingId);

        if (building.getManager() == null || !building.getManager().getStaffId().equals(staffId)) {
            throw new AppException("Tòa nhà này không do nhân viên này quản lý");
        }

        nv.removeBuilding(building);
        toaNhaService.saveToaNha(building);
        nhanVienRepository.save(nv);

        return nhanVienMapper.toDetailDTO(nv);
    }
}
