
package itsm_service_desk.controller;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import itsm_service_desk.dto.TicketResponseDTO;
import itsm_service_desk.entity.Ticket;
import itsm_service_desk.security.CustomUserDetails;
import itsm_service_desk.service.TicketService;

@RestController
@RequestMapping("/api/tickets")
public class TicketController {

    private final TicketService ticketService;

    public TicketController(TicketService ticketService) {
        this.ticketService = ticketService;
    }

    // Get all tickets according to logged-in user's role
    @GetMapping
    public List<TicketResponseDTO> getAllTickets(
            @AuthenticationPrincipal CustomUserDetails userDetails) {

        String role = userDetails.getAuthorities()
                .iterator()
                .next()
                .getAuthority();

        Long userId = userDetails.getUser().getUserId();

        if (role.equals("ROLE_ADMIN")) {
            return ticketService.getAllTickets();
        }
        else if (role.equals("ROLE_AGENT")) {
            return ticketService.getTicketsByAssignedAgent(userId);
        }
        else if (role.equals("ROLE_REQUESTER")) {
            return ticketService.getTicketsByCreator(userId);
        }

        throw new AccessDeniedException(
                "You do not have permission to access tickets."
        );
    }

    // Advanced search, filtering, sorting and pagination - ADMIN only
    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping("/search")
    public Page<TicketResponseDTO> searchTickets(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String priority,
            @RequestParam(required = false) Long categoryId,

            @RequestParam(required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME)
            LocalDateTime startDate,

            @RequestParam(required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME)
            LocalDateTime endDate,

            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "createdAt") String sortBy,
            @RequestParam(defaultValue = "DESC") String sortDirection) {

        return ticketService.searchTickets(
                keyword,
                status,
                priority,
                categoryId,
                startDate,
                endDate,
                page,
                size,
                sortBy,
                sortDirection
        );
    }

    // Get ticket by ID according to logged-in user's role
    @GetMapping("/{id}")
    public TicketResponseDTO getTicketById(
            @PathVariable Long id,
            @AuthenticationPrincipal CustomUserDetails userDetails) {

        String role = userDetails.getAuthorities()
                .iterator()
                .next()
                .getAuthority();

        Long userId = userDetails.getUser().getUserId();

        if (role.equals("ROLE_ADMIN")) {
            return ticketService.getTicketById(id);
        }
        else if (role.equals("ROLE_AGENT")
                || role.equals("ROLE_REQUESTER")) {

            TicketResponseDTO ticket =
                    ticketService.getTicketByIdForUser(id, userId);

            if (ticket != null) {
                return ticket;
            }
        }

        throw new AccessDeniedException(
                "You do not have permission to access this ticket."
        );
    }

    // Get ticket by ticket number
    @GetMapping("/number/{ticketNumber}")
    public TicketResponseDTO getTicketByNumber(
            @PathVariable String ticketNumber,
            @AuthenticationPrincipal CustomUserDetails userDetails) {

        String role = userDetails.getAuthorities()
                .iterator()
                .next()
                .getAuthority();

        Long userId = userDetails.getUser().getUserId();

        if (role.equals("ROLE_ADMIN")) {
            return ticketService.getTicketByNumber(ticketNumber);
        }
        else if (role.equals("ROLE_AGENT")
                || role.equals("ROLE_REQUESTER")) {

            TicketResponseDTO ticket =
                    ticketService.getTicketByNumberForUser(
                            ticketNumber, userId
                    );

            if (ticket != null) {
                return ticket;
            }
        }

        throw new AccessDeniedException(
                "You do not have permission to access this ticket."
        );
    }

    // Get tickets by status
    @GetMapping("/status/{status}")
    public List<TicketResponseDTO> getTicketsByStatus(
            @PathVariable String status,
            @AuthenticationPrincipal CustomUserDetails userDetails) {

        String role = userDetails.getAuthorities()
                .iterator()
                .next()
                .getAuthority();

        Long userId = userDetails.getUser().getUserId();

        if (role.equals("ROLE_ADMIN")) {
            return ticketService.getTicketsByStatus(status);
        }
        else if (role.equals("ROLE_AGENT")) {
            return ticketService.getTicketsByStatusAndAssignedAgent(
                    status, userId
            );
        }
        else if (role.equals("ROLE_REQUESTER")) {
            return ticketService.getTicketsByStatusAndCreator(
                    status, userId
            );
        }

        throw new AccessDeniedException(
                "You do not have permission to access these tickets."
        );
    }

    // Get tickets by priority
    @GetMapping("/priority/{priority}")
    public List<TicketResponseDTO> getTicketsByPriority(
            @PathVariable String priority,
            @AuthenticationPrincipal CustomUserDetails userDetails) {

        String role = userDetails.getAuthorities()
                .iterator()
                .next()
                .getAuthority();

        Long userId = userDetails.getUser().getUserId();

        if (role.equals("ROLE_ADMIN")) {
            return ticketService.getTicketsByPriority(priority);
        }
        else if (role.equals("ROLE_AGENT")) {
            return ticketService.getTicketsByPriorityAndAssignedAgent(
                    priority, userId
            );
        }
        else if (role.equals("ROLE_REQUESTER")) {
            return ticketService.getTicketsByPriorityAndCreator(
                    priority, userId
            );
        }

        throw new AccessDeniedException(
                "You do not have permission to access these tickets."
        );
    }

    // Create new ticket - only REQUESTER can create
    @PreAuthorize("hasRole('REQUESTER')")
    @PostMapping
    public TicketResponseDTO createTicket(
            @RequestBody Ticket ticket,
            @AuthenticationPrincipal CustomUserDetails userDetails) {

        ticket.setCreatedBy(userDetails.getUser());
        ticket.setAssignedTo(null);

        return ticketService.saveTicket(ticket);
    }

    // Assign ticket to an AGENT - only ADMIN can assign
    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping("/{ticketId}/assign/{agentId}")
    public TicketResponseDTO assignTicketToAgent(
            @PathVariable Long ticketId,
            @PathVariable Long agentId,
            @AuthenticationPrincipal CustomUserDetails userDetails) {

        Long adminUserId = userDetails.getUser().getUserId();

        return ticketService.assignTicketToAgent(
                ticketId,
                agentId,
                adminUserId
        );
    }

    // Update ticket status - only ADMIN and assigned AGENT
    @PreAuthorize("hasAnyRole('ADMIN', 'AGENT')")
    @PutMapping("/{ticketId}/status")
    public TicketResponseDTO updateTicketStatus(
            @PathVariable Long ticketId,
            @RequestParam String status,
            @AuthenticationPrincipal CustomUserDetails userDetails) {

        String role = userDetails.getAuthorities()
                .iterator()
                .next()
                .getAuthority();

        Long userId = userDetails.getUser().getUserId();

        if (role.equals("ROLE_AGENT")) {

            TicketResponseDTO ticket =
                    ticketService.getTicketByIdForUser(ticketId, userId);

            if (ticket == null
                    || ticket.getAssignedToId() == null
                    || !ticket.getAssignedToId().equals(userId)) {

                throw new AccessDeniedException(
                        "You can update only tickets assigned to you."
                );
            }
        }

        return ticketService.updateTicketStatus(
                ticketId,
                status,
                userId
        );
    }
}
