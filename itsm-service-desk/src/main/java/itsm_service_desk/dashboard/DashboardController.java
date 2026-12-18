
package itsm_service_desk.dashboard;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/dashboard")
public class DashboardController {

    private final DashboardService dashboardService;

    public DashboardController(DashboardService dashboardService) {
        this.dashboardService = dashboardService;
    }

    // Get dashboard summary
    @GetMapping("/summary")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<DashboardResponseDTO> getDashboardSummary() {

        DashboardResponseDTO response =
                dashboardService.getDashboardSummary();

        return ResponseEntity.ok(response);
    }

    // Get priority-wise ticket statistics
    @GetMapping("/priority")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<PriorityStatisticsDTO> getPriorityStatistics() {

        PriorityStatisticsDTO response =
                dashboardService.getPriorityStatistics();

        return ResponseEntity.ok(response);
    }

    // Get category-wise ticket statistics
    @GetMapping("/category")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<CategoryStatisticsDTO>> getCategoryStatistics() {

        List<CategoryStatisticsDTO> response =
                dashboardService.getCategoryStatistics();

        return ResponseEntity.ok(response);
    }

    // Get agent-wise workload statistics
    @GetMapping("/agent-workload")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<AgentWorkloadDTO>> getAgentWorkload() {

        List<AgentWorkloadDTO> response =
                dashboardService.getAgentWorkload();

        return ResponseEntity.ok(response);
    }

    // Get SLA performance statistics
    @GetMapping("/sla-performance")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<SlaPerformanceDTO> getSlaPerformance() {

        SlaPerformanceDTO response =
                dashboardService.getSlaPerformance();

        return ResponseEntity.ok(response);
    }

    // Get daily ticket analytics
    @GetMapping("/ticket-analytics")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<TicketAnalyticsDTO>> getTicketAnalytics() {

        List<TicketAnalyticsDTO> response =
                dashboardService.getTicketAnalytics();

        return ResponseEntity.ok(response);
    }
}
