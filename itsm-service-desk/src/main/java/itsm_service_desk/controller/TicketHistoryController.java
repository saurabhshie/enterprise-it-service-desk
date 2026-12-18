
package itsm_service_desk.controller;

import java.util.List;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import itsm_service_desk.dto.TicketHistoryResponseDTO;
import itsm_service_desk.service.TicketHistoryService;

@RestController
@RequestMapping("/api/ticket-history")
@PreAuthorize("hasRole('ADMIN')")
public class TicketHistoryController {

    private final TicketHistoryService ticketHistoryService;

    public TicketHistoryController(TicketHistoryService ticketHistoryService) {
        this.ticketHistoryService = ticketHistoryService;
    }

    // Get all ticket history records (ADMIN only)
    @GetMapping
    public List<TicketHistoryResponseDTO> getAllHistory() {
        return ticketHistoryService.getAllHistory();
    }

    // Get history by history ID (ADMIN only)
    @GetMapping("/{id}")
    public TicketHistoryResponseDTO getHistoryById(@PathVariable Long id) {
        return ticketHistoryService.getHistoryById(id);
    }

    // Get complete history of a particular ticket (ADMIN only)
    @GetMapping("/ticket/{ticketId}")
    public List<TicketHistoryResponseDTO> getHistoryByTicketId(
            @PathVariable Long ticketId) {

        return ticketHistoryService.getHistoryByTicketId(ticketId);
    }
}
