
package itsm_service_desk.service;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import itsm_service_desk.entity.Notification;
import itsm_service_desk.entity.Ticket;
import itsm_service_desk.entity.User;
import itsm_service_desk.repository.NotificationRepository;
import itsm_service_desk.repository.TicketRepository;
import itsm_service_desk.repository.UserRepository;

@Service
@Transactional
public class NotificationService {

    private final NotificationRepository notificationRepository;
    private final UserRepository userRepository;
    private final TicketRepository ticketRepository;

    public NotificationService(
            NotificationRepository notificationRepository,
            UserRepository userRepository,
            TicketRepository ticketRepository) {

        this.notificationRepository = notificationRepository;
        this.userRepository = userRepository;
        this.ticketRepository = ticketRepository;
    }

    // Create a notification
    public Notification createNotification(
            Long userId,
            Long ticketId,
            String title,
            String message) {

        User user = userRepository.findById(userId)
                .orElseThrow(() ->
                        new IllegalArgumentException("User not found"));

        Notification notification = new Notification();

        notification.setUser(user);

        if (ticketId != null) {

            Ticket ticket = ticketRepository.findById(ticketId)
                    .orElseThrow(() ->
                            new IllegalArgumentException("Ticket not found"));

            notification.setTicket(ticket);
        }

        notification.setTitle(title);
        notification.setMessage(message);
        notification.setIsRead(false);

        return notificationRepository.save(notification);
    }

    // Get all notifications for a user
    @Transactional(readOnly = true)
    public List<Notification> getUserNotifications(Long userId) {

        return notificationRepository
                .findAllWithTicketByUserId(userId);
    }

    // Get unread notification count
    @Transactional(readOnly = true)
    public long getUnreadCount(Long userId) {

        return notificationRepository
                .countByUser_UserIdAndIsRead(userId, false);
    }

    // Mark one notification as read
    public Notification markAsRead(
            Long notificationId,
            Long userId) {

        Notification notification = notificationRepository
                .findWithTicketByNotificationIdAndUserId(
                        notificationId, userId)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Notification not found or access denied"));

        notification.setIsRead(true);

        return notificationRepository.save(notification);
    }

    // Mark all notifications as read
    public void markAllAsRead(Long userId) {

        List<Notification> notifications =
                notificationRepository
                        .findByUser_UserIdAndIsReadOrderByCreatedAtDesc(
                                userId, false);

        for (Notification notification : notifications) {
            notification.setIsRead(true);
        }

        notificationRepository.saveAll(notifications);
    }
}
