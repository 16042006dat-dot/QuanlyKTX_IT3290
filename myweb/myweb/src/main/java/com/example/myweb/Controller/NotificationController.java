package com.example.myweb.Controller;

import com.example.myweb.Entity.Notification;
import com.example.myweb.Service.NotificationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/notifications")
public class NotificationController {

    @Autowired
    private NotificationService notificationService;

    // Lấy danh sách thông báo
    @GetMapping
    public ResponseEntity<List<Notification>> getAllNotifications() {
        return ResponseEntity.ok(notificationService.getAllNotifications());
    }

    // Lấy chi tiết một thông báo
    @GetMapping("/{id}")
    public ResponseEntity<?> getNotificationById(@PathVariable Long id) {
        try {
            Notification notification = notificationService.getNotificationById(id);
            if (notification != null) {
                return ResponseEntity.ok(notification);
            } else {
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Không tìm thấy thông báo");
            }
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Lỗi: " + e.getMessage());
        }
    }

    // Tạo thông báo mới (chỉ dành cho ADMIN)
    @PostMapping
    public ResponseEntity<?> createNotification(
            @RequestParam("title") String title,
            @RequestParam("content") String content,
            @RequestParam(value = "image", required = false) MultipartFile image) {
        
        try {
            // Lấy tên người đăng từ Security Context
            String username = SecurityContextHolder.getContext().getAuthentication().getName();

            // Xử lý upload ảnh
            String imageUrl = null;
            if (image != null && !image.isEmpty()) {
                // Tạo thư mục uploads nếu chưa có
                File uploadDir = new File("uploads");
                if (!uploadDir.exists()) {
                    uploadDir.mkdir();
                }

                // Đổi tên file để tránh trùng lặp
                String originalFilename = image.getOriginalFilename();
                String extension = "";
                if (originalFilename != null && originalFilename.contains(".")) {
                    extension = originalFilename.substring(originalFilename.lastIndexOf("."));
                }
                String newFilename = UUID.randomUUID().toString() + extension;

                Path path = Paths.get("uploads/" + newFilename);
                Files.write(path, image.getBytes());

                // Đường dẫn URL để trả về frontend
                imageUrl = "/uploads/" + newFilename;
            }

            // Lưu thông báo vào CSDL
            Notification notification = new Notification();
            notification.setTitle(title);
            notification.setContent(content);
            notification.setImageUrl(imageUrl);
            notification.setCreatedBy(username);

            Notification saved = notificationService.createNotification(notification);
            return ResponseEntity.status(HttpStatus.CREATED).body(saved);

        } catch (IOException e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Lỗi khi tải ảnh lên: " + e.getMessage());
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body("Lỗi: " + e.getMessage());
        }
    }

    // Xóa thông báo (chỉ dành cho ADMIN)
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteNotification(@PathVariable Long id) {
        try {
            notificationService.deleteNotification(id);
            return ResponseEntity.ok("Xóa thông báo thành công");
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Lỗi khi xóa thông báo: " + e.getMessage());
        }
    }
}
