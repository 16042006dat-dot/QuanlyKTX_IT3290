    package com.example.myweb.Service;

    import com.example.myweb.Entity.User;
    import com.example.myweb.Exception.AppException;
    import com.example.myweb.Repository.*;
    import org.springframework.stereotype.Service;
    import org.springframework.transaction.annotation.Transactional;

    import java.util.List;

    @Service
    public class UserService {

        private final UserRepository repo;
        private final HopDongRepository hopRepo;

        public UserService(UserRepository repo, HopDongRepository hopRepo) {
            this.repo = repo;
            this.hopRepo = hopRepo;
        }

        public List<User> getAll() {
            return repo.findAll();
        }

        public User create(User user) {
            if (repo.existsById(user.getId())) {
                throw new AppException("USER_EXISTS");
            }
            return repo.save(user);
        }

        @Transactional
        @SuppressWarnings("all")
        public void delete(int id) {
            User u = repo.findById(id)
                    .orElseThrow(() -> new AppException("USER_NOT_FOUND"));

            u.setRoom(null);
            // HopDong sẽ tự động xóa theo cascade
            repo.delete(u);
        }

        public List<User> available() {
            return repo.findByRoomIsNull();
        }
    }