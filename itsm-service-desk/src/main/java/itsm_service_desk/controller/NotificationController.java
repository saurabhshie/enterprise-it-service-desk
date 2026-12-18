
package itsm_service_desk.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import itsm_service_desk.dto.NotificationResponseDTO;
import itsm_service_desk.entity.Notification;
import itsm_service_desk.security.CustomUserDetails;
import itsm_service_desk.service.NotificationService;

@RestController
@RequestMapping("/api/notifications")
public class NotificationController {

    private final NotificationService notificationService;

    public NotificationController(
            NotificationService notificationService) {

        this.notificationService = notificationService;
    }

    // Get all notifications for logged-in user
    @GetMapping
    public ResponseEntity<List<NotificationResponseDTO>> getNotifications(
            Authentication authentication) {

        Long userId = getLoggedInUserId(authentication);

        List<NotificationResponseDTO> notifications =
                notificationService.getUserNotifications(userId)
                        .stream()
                        .map(this::convertToDTO)
                        .toList();

        return ResponseEntity.ok(notifications);
    }

    // Get unread notification count
    @GetMapping("/unread-count")
    public ResponseEntity<Long> getUnreadCount(
            Authentication authentication) {

        Long userId = getLoggedInUserId(authentication);

        return ResponseEntity.ok(
                notificationService.getUnreadCount(userId));
    }

    // Mark one notification as read
    @PutMapping("/{notificationId}/read")
    public ResponseEntity<NotificationResponseDTO> markAsRead(
            @PathVariable Long notificationId,
            Authentication authentication) {

        Long userId = getLoggedInUserId(authentication);

        Notification notification =
                notificationService.markAsRead(
                        notificationId, userId);

        return ResponseEntity.ok(convertToDTO(notification));
    }

    // Mark all notifications as read
    @PutMapping("/read-all")
    public ResponseEntity<String> markAllAsRead(
            Authentication authentication) {

        Long userId = getLoggedInUserId(authentication);

        notificationService.markAllAsRead(userId);

        return ResponseEntity.ok(
                "All notifications marked as read successfully.");
    }

    // Get logged-in user ID from JWT authentication
    private Long getLoggedInUserId(Authentication authentication) {

        CustomUserDetails userDetails =
                (CustomUserDetails) authentication.getPrincipal();

        return userDetails.getUser().getUserId();
    }

    // Convert entity to DTO
    private NotificationResponseDTO convertToDTO(
            Notification notification) {

        NotificationResponseDTO dto =
                new NotificationResponseDTO();

        dto.setNotificationId(notification.getNotificationId());
        dto.setTitle(notification.getTitle());
        dto.setMessage(notification.getMessage());
        dto.setIsRead(notification.getIsRead());
        dto.setCreatedAt(notification.getCreatedAt());

        if (notification.getTicket() != null) {

            dto.setTicketId(
                    notification.getTicket().getTicketId());

            dto.setTicketNumber(
                    notification.getTicket().getTicketNumber());
        }

        return dto;
    }
}
