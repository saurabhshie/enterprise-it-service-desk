
package itsm_service_desk.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import itsm_service_desk.entity.TicketHistory;

@Repository
public interface TicketHistoryRepository extends JpaRepository<TicketHistory, Long> {

    // Get ticket history in chronological order
    List<TicketHistory> findByTicket_TicketIdOrderByChangedAtAsc(Long ticketId);

}
