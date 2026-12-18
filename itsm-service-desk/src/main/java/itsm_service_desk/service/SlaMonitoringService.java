
package itsm_service_desk.service;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import itsm_service_desk.entity.Ticket;
import itsm_service_desk.repository.TicketRepository;

@Service
public class SlaMonitoringService {

    private final TicketRepository ticketRepository;

    public SlaMonitoringService(TicketRepository ticketRepository) {
        this.ticketRepository = ticketRepository;
    }

    // Automatically monitor SLA deadlines every 60 seconds
    @Scheduled(fixedDelay = 60000)
    @Transactional
    public void monitorSlaDeadlines() {

        LocalDateTime currentTime = LocalDateTime.now();

        // Check overdue Response SLA tickets
        List<Ticket> responseBreachedTickets =
                ticketRepository
                .findByResponseDeadlineBeforeAndFirstResponseAtIsNullAndResponseSlaStatus(
                        currentTime, "PENDING");

        for (Ticket ticket : responseBreachedTickets) {

            ticket.setResponseSlaStatus("BREACHED");

            ticketRepository.save(ticket);
        }

        // Check overdue Resolution SLA tickets
        List<Ticket> resolutionBreachedTickets =
                ticketRepository
                .findByResolutionDeadlineBeforeAndResolutionSlaCompletedAtIsNullAndResolutionSlaStatus(
                        currentTime, "PENDING");

        for (Ticket ticket : resolutionBreachedTickets) {

            ticket.setResolutionSlaStatus("BREACHED");

            ticketRepository.save(ticket);
        }

        System.out.println("SLA Monitoring Completed at: " + currentTime);
        System.out.println("Response SLA Breached Tickets: "
                + responseBreachedTickets.size());
        System.out.println("Resolution SLA Breached Tickets: "
                + resolutionBreachedTickets.size());
    }
}
