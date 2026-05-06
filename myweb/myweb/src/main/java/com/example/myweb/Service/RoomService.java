package com.example.myweb.Service;

import com.example.myweb.Entity.Room;
import com.example.myweb.Entity.User;
import com.example.myweb.Exception.AppException;
import com.example.myweb.Repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class RoomService {

    private final RoomRepository repo;
    private final UserRepository userRepo;
    private final HopDongRepository hopRepo;

    public RoomService(RoomRepository repo,
                       UserRepository userRepo,
                       HopDongRepository hopRepo) {
        this.repo = repo;
        this.userRepo = userRepo;
        this.hopRepo = hopRepo;
    }

    public List<Room> getAll() {
        return repo.findAll();
    }

    @SuppressWarnings("all")
    public Room getById(Integer id) {
        return repo.findById(id)
                .orElseThrow(() -> new AppException("ROOM_NOT_FOUND"));
    }

    @SuppressWarnings("all")
    public Room create(Room room) {
        if (repo.existsById(room.getMaPhong())) {
            throw new AppException("ROOM_EXISTS");
        }
        return repo.save(room);
    }

    @Transactional
    @SuppressWarnings("all")
    public void delete(Integer id) {
        Room r = getById(id);

        // 1. Gỡ user khỏi phòng (copy list để tránh lỗi)
        List<User> users = List.copyOf(r.getUsers());
        for (User u : users) {
            u.setRoom(null);
        }
        userRepo.saveAll(users);

        // 2. Xóa hợp đồng (nếu có)
        hopRepo.deleteAll(r.getHopDongs());

        // 3. Xóa phòng
        repo.delete(r);
    }

    @Transactional
    @SuppressWarnings("all")
    public Room addUser(Integer roomId, Integer userId) {

        Room r = getById(roomId);
        User u = userRepo.findById(userId)
                .orElseThrow(() -> new AppException("USER_NOT_FOUND"));

        if (u.getRoom() != null) {
            throw new AppException("USER_HAS_ROOM");
        }

        if (r.getUsers().size() >= r.getSucChua()) {
            throw new AppException("ROOM_FULL");
        }

        u.setRoom(r);
        userRepo.save(u);

        return repo.save(r);
    }

    @Transactional
    @SuppressWarnings("all")
    public Room removeUser(Integer roomId, Integer userId) {

        User u = userRepo.findById(userId)
                .orElseThrow(() -> new AppException("USER_NOT_FOUND"));

        u.setRoom(null);
        userRepo.save(u);

        return getById(roomId);
    }

    public List<Room> availableRooms() {
        return repo.findAvailableRooms();
    }
}