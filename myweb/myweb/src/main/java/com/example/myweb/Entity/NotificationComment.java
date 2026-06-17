package com.example.myweb.Entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import com.fasterxml.jackson.annotation.JsonIgnore;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "notification_comments")
public class NotificationComment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "notification_id", nullable = false)
    @JsonIgnore
    private Notification notification;

    @Column(name = "username", nullable = false)
    private String username;

    @Column(nullable = false, columnDefinition = "NVARCHAR(MAX)")
    private String content;

    @Column(name = "parent_comment_id")
    private Long parentCommentId; // Nếu là reply, lưu ID của comment gốc

    @Column(name = "created_at", nullable = false)
    private LocalDateTime createdAt;

    // Cờ đánh dấu admin chưa đọc (hiện chấm đỏ cho admin)
    @Column(name = "is_read_by_admin", nullable = false)
    private boolean isReadByAdmin = false;

    // Cờ đánh dấu sinh viên chưa đọc (hiện chấm đỏ cho sinh viên khi admin reply)
    @Column(name = "is_read_by_student", nullable = false)
    private boolean isReadByStudent = false;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
    }
}
