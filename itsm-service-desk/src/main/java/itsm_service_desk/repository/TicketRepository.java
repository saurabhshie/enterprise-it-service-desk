
package itsm_service_desk.repository;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import itsm_service_desk.entity.Ticket;

public interface TicketRepository extends JpaRepository<Ticket, Long>,
        JpaSpecificationExecutor<Ticket> {

    Ticket findByTicketNumber(String ticketNumber);

    List<Ticket> findByStatus(String status);

    List<Ticket> findByPriority(String priority);

    List<Ticket> findByCreatedBy_UserId(Long userId);

    List<Ticket> findByAssignedTo_UserId(Long userId);

    List<Ticket> findByStatusAndCreatedBy_UserId(String status, Long userId);

    List<Ticket> findByStatusAndAssignedTo_UserId(String status, Long userId);

    List<Ticket> findByPriorityAndCreatedBy_UserId(String priority, Long userId);

    List<Ticket> findByPriorityAndAssignedTo_UserId(String priority, Long userId);

    List<Ticket> findByResponseDeadlineBeforeAndFirstResponseAtIsNullAndResponseSlaStatus(
            LocalDateTime currentTime, String responseSlaStatus);

    List<Ticket> findByResolutionDeadlineBeforeAndResolutionSlaCompletedAtIsNullAndResolutionSlaStatus(
            LocalDateTime currentTime, String resolutionSlaStatus);

    Page<Ticket> findByTitleContainingIgnoreCaseOrTicketNumberContainingIgnoreCase(
            String title, String ticketNumber, Pageable pageable);

    Page<Ticket> findByStatus(String status, Pageable pageable);

    Page<Ticket> findByPriority(String priority, Pageable pageable);

    Page<Ticket> findByCreatedBy_UserId(Long userId, Pageable pageable);

    Page<Ticket> findByAssignedTo_UserId(Long userId, Pageable pageable);

    Page<Ticket> findByCategory_CategoryId(Long categoryId, Pageable pageable);

    Page<Ticket> findByCreatedAtBetween(
            LocalDateTime startDate, LocalDateTime endDate, Pageable pageable);

    // Dashboard: Count tickets by status
    long countByStatus(String status);

    // Dashboard: Count tickets by priority
    long countByPriority(String priority);

    // Dashboard: Count tickets by category
    long countByCategory_CategoryId(Long categoryId);

    // Dashboard: Agent-wise workload statistics
    long countByAssignedTo_UserId(Long userId);

    long countByStatusAndAssignedTo_UserId(String status, Long userId);

    // Dashboard: Response SLA statistics
    long countByResponseSlaStatus(String responseSlaStatus);

    // Dashboard: Resolution SLA statistics
    long countByResolutionSlaStatus(String resolutionSlaStatus);

    // Dashboard: Daily ticket creation analytics
    @Query(value = """
            SELECT CAST(created_at AS DATE) AS ticket_date,
                   COUNT(*) AS ticket_count
            FROM tickets
            WHERE created_at >= :startDate
              AND created_at < :endDate
            GROUP BY CAST(created_at AS DATE)
            ORDER BY CAST(created_at AS DATE)
            """, nativeQuery = true)
    List<Object[]> getDailyTicketAnalytics(
            @Param("startDate") LocalDateTime startDate,
            @Param("endDate") LocalDateTime endDate
    );
}
