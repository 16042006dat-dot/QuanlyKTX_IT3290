package com.example.myweb.Controller;

import com.example.myweb.DTO.NotificationDTO;
import com.example.myweb.Entity.Notification;
import com.example.myweb.Entity.NotificationComment;
import com.example.myweb.Service.NotificationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/notifications")
public class NotificationController {

    @Autowired
    private NotificationService notificationService;

    // Lấy danh sách thông báo
    @GetMapping
    public ResponseEntity<List<NotificationDTO>> getAllNotifications() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        String username = (auth != null && auth.isAuthenticated() && !auth.getName().equals("anonymousUser")) ? auth.getName() : null;
        
        boolean isAdmin = auth != null && auth.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN") || a.getAuthority().equals("ROLE_STAFF"));

        return ResponseEntity.ok(notificationService.getAllNotificationsWithDetails(username, isAdmin));
    }

    // Lấy chi tiết một thông báo (bao gồm comment)
    @GetMapping("/{id}")
    public ResponseEntity<?> getNotificationById(@PathVariable Long id) {
        try {
            Authentication auth = SecurityContextHolder.getContext().getAuthentication();
            String username = (auth != null && auth.isAuthenticated() && !auth.getName().equals("anonymousUser")) ? auth.getName() : null;

            NotificationDTO notification = notificationService.getNotificationDetailsById(id, username);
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

    // React (Like/Dislike)
    @PostMapping("/{id}/react")
    public ResponseEntity<?> reactToNotification(@PathVariable Long id, @RequestBody Map<String, String> body) {
        try {
            String type = body.get("type"); // LIKE or DISLIKE
            if (type == null || (!type.equalsIgnoreCase("LIKE") && !type.equalsIgnoreCase("DISLIKE"))) {
                return ResponseEntity.badRequest().body("Type must be LIKE or DISLIKE");
            }

            String username = SecurityContextHolder.getContext().getAuthentication().getName();
            notificationService.reactToNotification(id, username, type);
            return ResponseEntity.ok("Thao tác thành công");
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("Lỗi: " + e.getMessage());
        }
    }

    // Comment
    @PostMapping("/{id}/comment")
    public ResponseEntity<?> addComment(@PathVariable Long id, @RequestBody Map<String, String> body) {
        try {
            String content = body.get("content");
            String parentIdStr = body.get("parentCommentId");
            Long parentId = (parentIdStr != null && !parentIdStr.isEmpty()) ? Long.parseLong(parentIdStr) : null;

            String username = SecurityContextHolder.getContext().getAuthentication().getName();
            
            NotificationComment comment = notificationService.addComment(id, username, content, parentId);
            return ResponseEntity.ok(comment);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("Lỗi: " + e.getMessage());
        }
    }

    // Mark comments as read by Admin
    @PutMapping("/{id}/read-admin")
    public ResponseEntity<?> markAsReadByAdmin(@PathVariable Long id) {
        try {
            notificationService.markCommentsAsReadByAdmin(id);
            return ResponseEntity.ok("Đã đánh dấu đọc (Admin)");
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("Lỗi: " + e.getMessage());
        }
    }

    // Mark replies as read by Student
    @PutMapping("/{id}/read-student")
    public ResponseEntity<?> markAsReadByStudent(@PathVariable Long id) {
        try {
            String username = SecurityContextHolder.getContext().getAuthentication().getName();
            notificationService.markRepliesAsReadByStudent(id, username);
            return ResponseEntity.ok("Đã đánh dấu đọc (Student)");
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("Lỗi: " + e.getMessage());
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
