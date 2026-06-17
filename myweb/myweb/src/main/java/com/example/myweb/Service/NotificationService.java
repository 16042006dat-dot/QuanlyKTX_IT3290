package com.example.myweb.Service;

import com.example.myweb.DTO.NotificationDTO;
import com.example.myweb.Entity.Notification;
import com.example.myweb.Entity.NotificationComment;
import com.example.myweb.Entity.NotificationReaction;
import com.example.myweb.Repository.NotificationCommentRepository;
import com.example.myweb.Repository.NotificationReactionRepository;
import com.example.myweb.Repository.NotificationRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class NotificationService {

    @Autowired
    private NotificationRepository notificationRepository;

    @Autowired
    private NotificationReactionRepository reactionRepository;

    @Autowired
    private NotificationCommentRepository commentRepository;

    public List<NotificationDTO> getAllNotificationsWithDetails(String username, boolean isAdmin) {
        List<Notification> notifications = notificationRepository.findAllByOrderByCreatedAtDesc();
        return notifications.stream().map(notification -> {
            NotificationDTO dto = new NotificationDTO(notification);
            
            // Lấy lượt like, dislike
            dto.setLikesCount(reactionRepository.countByNotificationIdAndReactionType(notification.getId(), NotificationReaction.ReactionType.LIKE));
            dto.setDislikesCount(reactionRepository.countByNotificationIdAndReactionType(notification.getId(), NotificationReaction.ReactionType.DISLIKE));
            
            // User reaction
            if (username != null) {
                Optional<NotificationReaction> reaction = reactionRepository.findByNotificationIdAndUsername(notification.getId(), username);
                reaction.ifPresent(r -> dto.setUserReaction(r.getReactionType().name()));
            }

            // Unread comments
            if (isAdmin) {
                long unreadAdmin = commentRepository.countUnreadByAdmin(notification.getId());
                dto.setHasUnreadCommentsForAdmin(unreadAdmin > 0);
            } else if (username != null) {
                long unreadStudent = commentRepository.countUnreadRepliesForStudent(username, notification.getId());
                dto.setHasUnreadRepliesForStudent(unreadStudent > 0);
            }

            return dto;
        }).collect(Collectors.toList());
    }

    public NotificationDTO getNotificationDetailsById(Long id, String username) {
        Notification notification = notificationRepository.findById(id).orElse(null);
        if (notification == null) return null;

        NotificationDTO dto = new NotificationDTO(notification);
        dto.setLikesCount(reactionRepository.countByNotificationIdAndReactionType(id, NotificationReaction.ReactionType.LIKE));
        dto.setDislikesCount(reactionRepository.countByNotificationIdAndReactionType(id, NotificationReaction.ReactionType.DISLIKE));
        
        if (username != null) {
            Optional<NotificationReaction> reaction = reactionRepository.findByNotificationIdAndUsername(id, username);
            reaction.ifPresent(r -> dto.setUserReaction(r.getReactionType().name()));
        }

        // Fetch comments
        List<NotificationComment> comments = commentRepository.findByNotificationIdOrderByCreatedAtAsc(id);
        dto.setComments(comments);

        return dto;
    }

    public Notification getNotificationById(Long id) {
        return notificationRepository.findById(id).orElse(null);
    }

    public Notification createNotification(Notification notification) {
        return notificationRepository.save(notification);
    }

    public void deleteNotification(Long id) {
        notificationRepository.deleteById(id);
    }

    // Reaction
    public void reactToNotification(Long notificationId, String username, String type) {
        Notification notification = getNotificationById(notificationId);
        if (notification == null) return;

        Optional<NotificationReaction> existing = reactionRepository.findByNotificationIdAndUsername(notificationId, username);
        if (existing.isPresent()) {
            NotificationReaction reaction = existing.get();
            if (type.equalsIgnoreCase(reaction.getReactionType().name())) {
                // If same reaction, toggle off (delete)
                reactionRepository.delete(reaction);
            } else {
                // If different, update
                reaction.setReactionType(NotificationReaction.ReactionType.valueOf(type.toUpperCase()));
                reactionRepository.save(reaction);
            }
        } else {
            NotificationReaction reaction = new NotificationReaction();
            reaction.setNotification(notification);
            reaction.setUsername(username);
            reaction.setReactionType(NotificationReaction.ReactionType.valueOf(type.toUpperCase()));
            reactionRepository.save(reaction);
        }
    }

    // Comment
    public NotificationComment addComment(Long notificationId, String username, String content, Long parentCommentId) {
        Notification notification = getNotificationById(notificationId);
        if (notification == null) return null;

        NotificationComment comment = new NotificationComment();
        comment.setNotification(notification);
        comment.setUsername(username);
        comment.setContent(content);
        comment.setParentCommentId(parentCommentId);
        // By default isReadByAdmin=false, isReadByStudent=false in Entity
        return commentRepository.save(comment);
    }

    public void markCommentsAsReadByAdmin(Long notificationId) {
        commentRepository.markAsReadByAdmin(notificationId);
    }

    public void markRepliesAsReadByStudent(Long notificationId, String username) {
        commentRepository.markAsReadByStudent(notificationId, username);
    }
}

