
package itsm_service_desk.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import itsm_service_desk.entity.Notification;

public interface NotificationRepository
        extends JpaRepository<Notification, Long> {

    // Fetch notifications together with their associated tickets
    @Query("""
            SELECT n
            FROM Notification n
            LEFT JOIN FETCH n.ticket
            WHERE n.user.userId = :userId
            ORDER BY n.createdAt DESC
            """)
    List<Notification> findAllWithTicketByUserId(
            @Param("userId") Long userId);

    // Fetch one notification with its ticket
    @Query("""
            SELECT n
            FROM Notification n
            LEFT JOIN FETCH n.ticket
            WHERE n.notificationId = :notificationId
            AND n.user.userId = :userId
            """)
    Optional<Notification> findWithTicketByNotificationIdAndUserId(
            @Param("notificationId") Long notificationId,
            @Param("userId") Long userId);

    // Find unread notifications
    List<Notification> findByUser_UserIdAndIsReadOrderByCreatedAtDesc(
            Long userId, Boolean isRead);

    // Count unread notifications
    long countByUser_UserIdAndIsRead(Long userId, Boolean isRead);
}
