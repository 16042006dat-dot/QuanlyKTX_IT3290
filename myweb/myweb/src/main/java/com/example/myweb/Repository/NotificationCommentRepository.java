package com.example.myweb.Repository;

import com.example.myweb.Entity.NotificationComment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Repository
public interface NotificationCommentRepository extends JpaRepository<NotificationComment, Long> {
    List<NotificationComment> findByNotificationIdOrderByCreatedAtAsc(Long notificationId);
    
    // Đếm số lượng thông báo có comment mà admin chưa đọc
    @Query("SELECT COUNT(c) FROM NotificationComment c WHERE c.notification.id = :notificationId AND c.isReadByAdmin = false")
    long countUnreadByAdmin(Long notificationId);

    // Đếm số lượng reply trên các comment của một sinh viên cụ thể mà sinh viên đó chưa đọc
    // Logic: tìm các comment có parentCommentId là comment của username này, và isReadByStudent = false
    @Query("SELECT COUNT(reply) FROM NotificationComment reply JOIN NotificationComment parent ON reply.parentCommentId = parent.id WHERE parent.username = :username AND reply.notification.id = :notificationId AND reply.isReadByStudent = false")
    long countUnreadRepliesForStudent(String username, Long notificationId);

    // Đánh dấu đã đọc cho Admin
    @Modifying
    @Transactional
    @Query("UPDATE NotificationComment c SET c.isReadByAdmin = true WHERE c.notification.id = :notificationId AND c.isReadByAdmin = false")
    void markAsReadByAdmin(Long notificationId);

    // Đánh dấu đã đọc cho Student
    @Modifying
    @Transactional
    @Query("UPDATE NotificationComment reply SET reply.isReadByStudent = true WHERE reply.notification.id = :notificationId AND reply.isReadByStudent = false AND reply.parentCommentId IN (SELECT parent.id FROM NotificationComment parent WHERE parent.username = :username)")
    void markAsReadByStudent(Long notificationId, String username);
}
