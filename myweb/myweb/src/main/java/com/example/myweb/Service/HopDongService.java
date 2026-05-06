package com.example.myweb.Service;

import com.example.myweb.Entity.HopDong;
import com.example.myweb.Entity.Room;
import com.example.myweb.Entity.User;
import com.example.myweb.Exception.AppException;
import com.example.myweb.Repository.HopDongRepository;
import com.example.myweb.Repository.RoomRepository;
import com.example.myweb.Repository.UserRepository;

import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.security.core.Authentication;
import java.util.List;

@Service
public class HopDongService {

    private final HopDongRepository repo;
    private final UserRepository userRepo;
    private final RoomRepository roomRepo;

    public HopDongService(HopDongRepository repo,
                          UserRepository userRepo,
                          RoomRepository roomRepo) {
        this.repo = repo;
        this.userRepo = userRepo;
        this.roomRepo = roomRepo;
    }

    public List<HopDong> getAll() {
    // 1. Lấy thông tin đăng nhập
    Authentication auth = SecurityContextHolder.getContext().getAuthentication();
    String username = auth.getName(); 
    
    // 2. Kiểm tra xem có phải Admin không
    boolean isAdmin = auth.getAuthorities().stream()
            .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));

    // 3. Phân luồng xử lý
    if (isAdmin) {
        // ADMIN: Trả về tất cả hợp đồng, không cần quan tâm username là chữ hay số
        return repo.findAll();
    } else {
            // STUDENT: Ép kiểu username (MSSV) sang int để lọc
            try {
                int mssv = Integer.parseInt(username); 
                return repo.findByUserId(mssv);
            } catch (NumberFormatException e) {
                // Nếu một User thường mà username lại là chữ (sai logic hệ thống)
                // thì trả về danh sách trống để bảo mật.
                return List.of(); 
            }
        }
    }

    @Transactional
    @SuppressWarnings("all")
    public HopDong create(HopDong hd) {
        if (repo.existsById(hd.getMaHopDong())) {
            throw new AppException("HOPDONG_EXISTS");
        }

        User u = userRepo.findById(hd.getUser().getId())
                .orElseThrow(() -> new AppException("USER_NOT_FOUND"));

        Room r = roomRepo.findById(hd.getRoom().getMaPhong())
                .orElseThrow(() -> new AppException("ROOM_NOT_FOUND"));

        if (u.getRoom() != null) {
            throw new AppException("USER_HAS_ROOM");
        }

        if (r.getUsers().size() >= r.getSucChua()) {
            throw new AppException("ROOM_FULL");
        }

        u.setRoom(r);

        hd.setUser(u);
        hd.setRoom(r);

        return repo.save(hd);
    }

    @Transactional
    @SuppressWarnings("all")
    public HopDong update(int id, HopDong hd) {

        HopDong old = repo.findById(id)
                .orElseThrow(() -> new AppException("HOPDONG_NOT_FOUND"));

        User oldUser = old.getUser();
        Room oldRoom = old.getRoom();

        User newUser = userRepo.findById(hd.getUser().getId())
                .orElseThrow(() -> new AppException("USER_NOT_FOUND"));

        Room newRoom = roomRepo.findById(hd.getRoom().getMaPhong())
                .orElseThrow(() -> new AppException("ROOM_NOT_FOUND"));

        // Xử lý thay đổi user: gỡ user cũ khỏi room cũ, thêm user mới vào room mới
        if (oldUser.getId() != newUser.getId()) {
            // Gỡ user cũ khỏi room cũ
            oldUser.setRoom(null);
            userRepo.save(oldUser);
            
            // Thêm user mới vào room mới
            newUser.setRoom(newRoom);
            userRepo.save(newUser);
        } else if (oldRoom.getMaPhong() != newRoom.getMaPhong()) {
            // Nếu user không thay đổi nhưng room thay đổi: cập nhật room của user
            newUser.setRoom(newRoom);
            userRepo.save(newUser);
        }

        old.setUser(newUser);
        old.setRoom(newRoom);
        old.setNgayBatDau(hd.getNgayBatDau());
        old.setNgayKetThuc(hd.getNgayKetThuc());
        old.setTienCoc(hd.getTienCoc());
        old.setTrangThai(hd.getTrangThai());

        return repo.save(old);
    }

    @Transactional
    public void delete(int id) {

        HopDong hd = repo.findById(id)
                .orElseThrow(() -> new AppException("HOPDONG_NOT_FOUND"));

        User u = hd.getUser();
        if (u != null) {
            u.setRoom(null);
            userRepo.save(u);
        }

        repo.delete(hd);
    }

    public HopDong getById(int id) {
        return repo.findById(id)
                .orElseThrow(() -> new AppException("HOPDONG_NOT_FOUND"));
    }
}