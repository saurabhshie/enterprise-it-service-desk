
package itsm_service_desk.dashboard;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import itsm_service_desk.entity.Category;
import itsm_service_desk.entity.User;
import itsm_service_desk.repository.CategoryRepository;
import itsm_service_desk.repository.TicketRepository;
import itsm_service_desk.repository.UserRepository;

@Service
@Transactional(readOnly = true)
public class DashboardService {

    private final TicketRepository ticketRepository;
    private final CategoryRepository categoryRepository;
    private final UserRepository userRepository;

    public DashboardService(
            TicketRepository ticketRepository,
            CategoryRepository categoryRepository,
            UserRepository userRepository) {

        this.ticketRepository = ticketRepository;
        this.categoryRepository = categoryRepository;
        this.userRepository = userRepository;
    }

    // Get dashboard summary
    public DashboardResponseDTO getDashboardSummary() {

        long totalTickets = ticketRepository.count();

        long openTickets =
                ticketRepository.countByStatus("OPEN");

        long inProgressTickets =
                ticketRepository.countByStatus("IN_PROGRESS");

        long resolvedTickets =
                ticketRepository.countByStatus("RESOLVED");

        long closedTickets =
                ticketRepository.countByStatus("CLOSED");

        return new DashboardResponseDTO(
                totalTickets,
                openTickets,
                inProgressTickets,
                resolvedTickets,
                closedTickets
        );
    }

    // Get priority-wise ticket statistics
    public PriorityStatisticsDTO getPriorityStatistics() {

        long lowPriority =
                ticketRepository.countByPriority("LOW");

        long mediumPriority =
                ticketRepository.countByPriority("MEDIUM");

        long highPriority =
                ticketRepository.countByPriority("HIGH");

        long criticalPriority =
                ticketRepository.countByPriority("CRITICAL");

        return new PriorityStatisticsDTO(
                lowPriority,
                mediumPriority,
                highPriority,
                criticalPriority
        );
    }

    // Get category-wise ticket statistics
    public List<CategoryStatisticsDTO> getCategoryStatistics() {

        List<Category> categories = categoryRepository.findAll();

        List<CategoryStatisticsDTO> statistics = new ArrayList<>();

        for (Category category : categories) {

            long ticketCount =
                    ticketRepository.countByCategory_CategoryId(
                            category.getCategoryId()
                    );

            CategoryStatisticsDTO dto =
                    new CategoryStatisticsDTO(
                            category.getCategoryName(),
                            ticketCount
                    );

            statistics.add(dto);
        }

        return statistics;
    }

    // Get agent-wise workload statistics
    public List<AgentWorkloadDTO> getAgentWorkload() {

        List<User> agents =
                userRepository.findByRole_RoleName("AGENT");

        List<AgentWorkloadDTO> workloadList = new ArrayList<>();

        for (User agent : agents) {

            Long agentId = agent.getUserId();

            long totalAssignedTickets =
                    ticketRepository.countByAssignedTo_UserId(agentId);

            long openTickets =
                    ticketRepository.countByStatusAndAssignedTo_UserId(
                            "OPEN", agentId);

            long inProgressTickets =
                    ticketRepository.countByStatusAndAssignedTo_UserId(
                            "IN_PROGRESS", agentId);

            long resolvedTickets =
                    ticketRepository.countByStatusAndAssignedTo_UserId(
                            "RESOLVED", agentId);

            long closedTickets =
                    ticketRepository.countByStatusAndAssignedTo_UserId(
                            "CLOSED", agentId);

            AgentWorkloadDTO dto = new AgentWorkloadDTO(
                    agentId,
                    agent.getFullName(),
                    totalAssignedTickets,
                    openTickets,
                    inProgressTickets,
                    resolvedTickets,
                    closedTickets
            );

            workloadList.add(dto);
        }

        return workloadList;
    }

    // Get SLA performance statistics
    public SlaPerformanceDTO getSlaPerformance() {

        long responseMet =
                ticketRepository.countByResponseSlaStatus("MET");

        long responseBreached =
                ticketRepository.countByResponseSlaStatus("BREACHED");

        long responsePending =
                ticketRepository.countByResponseSlaStatus("PENDING");

        long totalResponseSlas =
                responseMet + responseBreached + responsePending;

        double responseCompliancePercentage = 0.0;

        if (totalResponseSlas > 0) {
            responseCompliancePercentage =
                    (responseMet * 100.0) / totalResponseSlas;
        }

        long resolutionMet =
                ticketRepository.countByResolutionSlaStatus("MET");

        long resolutionBreached =
                ticketRepository.countByResolutionSlaStatus("BREACHED");

        long resolutionPending =
                ticketRepository.countByResolutionSlaStatus("PENDING");

        long totalResolutionSlas =
                resolutionMet + resolutionBreached + resolutionPending;

        double resolutionCompliancePercentage = 0.0;

        if (totalResolutionSlas > 0) {
            resolutionCompliancePercentage =
                    (resolutionMet * 100.0) / totalResolutionSlas;
        }

        return new SlaPerformanceDTO(
                totalResponseSlas,
                responseMet,
                responseBreached,
                responsePending,
                Math.round(responseCompliancePercentage * 100.0) / 100.0,
                totalResolutionSlas,
                resolutionMet,
                resolutionBreached,
                resolutionPending,
                Math.round(resolutionCompliancePercentage * 100.0) / 100.0
        );
    }

    // Get daily ticket analytics for the last 7 calendar days
    public List<TicketAnalyticsDTO> getTicketAnalytics() {

        LocalDate today = LocalDate.now();

        LocalDate startDate = today.minusDays(6);
        LocalDate endDate = today.plusDays(1);

        LocalDateTime startDateTime = startDate.atStartOfDay();
        LocalDateTime endDateTime = endDate.atStartOfDay();

        List<Object[]> results =
                ticketRepository.getDailyTicketAnalytics(
                        startDateTime,
                        endDateTime
                );

        Map<LocalDate, Long> ticketCounts = new HashMap<>();

        for (Object[] row : results) {

            LocalDate date;

            if (row[0] instanceof java.sql.Date) {
                date = ((java.sql.Date) row[0]).toLocalDate();
            } else if (row[0] instanceof LocalDate) {
                date = (LocalDate) row[0];
            } else {
                date = LocalDate.parse(row[0].toString());
            }

            long count = ((Number) row[1]).longValue();

            ticketCounts.put(date, count);
        }

        List<TicketAnalyticsDTO> analytics = new ArrayList<>();

        for (int i = 0; i < 7; i++) {

            LocalDate date = startDate.plusDays(i);

            long count = ticketCounts.getOrDefault(date, 0L);

            analytics.add(new TicketAnalyticsDTO(date, count));
        }

        return analytics;
    }
}
