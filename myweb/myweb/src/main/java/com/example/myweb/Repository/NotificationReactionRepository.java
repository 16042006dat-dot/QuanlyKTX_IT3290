package com.example.myweb.Repository;

import com.example.myweb.Entity.NotificationReaction;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface NotificationReactionRepository extends JpaRepository<NotificationReaction, Long> {
    Optional<NotificationReaction> findByNotificationIdAndUsername(Long notificationId, String username);
    long countByNotificationIdAndReactionType(Long notificationId, NotificationReaction.ReactionType reactionType);
}
