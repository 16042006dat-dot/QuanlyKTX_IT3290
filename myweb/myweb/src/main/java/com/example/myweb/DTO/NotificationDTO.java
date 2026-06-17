package com.example.myweb.DTO;

import com.example.myweb.Entity.Notification;
import com.example.myweb.Entity.NotificationComment;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;

@Data
@NoArgsConstructor
public class NotificationDTO {
    private Long id;
    private String title;
    private String content;
    private String imageUrl;
    private LocalDateTime createdAt;
    private String createdBy;

    // Interaction stats
    private long likesCount;
    private long dislikesCount;
    
    // User specific status
    private String userReaction; // "LIKE", "DISLIKE", or null
    
    // Unread markers
    private boolean hasUnreadCommentsForAdmin;
    private boolean hasUnreadRepliesForStudent;

    // Optional list of comments for detail view
    private List<NotificationComment> comments;

    public NotificationDTO(Notification notification) {
        this.id = notification.getId();
        this.title = notification.getTitle();
        this.content = notification.getContent();
        this.imageUrl = notification.getImageUrl();
        this.createdAt = notification.getCreatedAt();
        this.createdBy = notification.getCreatedBy();
    }
}
