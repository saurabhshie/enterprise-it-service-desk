
package itsm_service_desk.service;

import java.util.List;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import itsm_service_desk.dto.TicketHistoryResponseDTO;
import itsm_service_desk.entity.TicketHistory;
import itsm_service_desk.repository.TicketHistoryRepository;

@Service
public class TicketHistoryService {

    private final TicketHistoryRepository ticketHistoryRepository;

    public TicketHistoryService(TicketHistoryRepository ticketHistoryRepository) {
        this.ticketHistoryRepository = ticketHistoryRepository;
    }

    @Transactional(readOnly = true)
    public List<TicketHistoryResponseDTO> getAllHistory() {

        return ticketHistoryRepository.findAll()
                .stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public TicketHistoryResponseDTO getHistoryById(Long id) {

        TicketHistory history = ticketHistoryRepository.findById(id).orElse(null);

        if (history == null) {
            return null;
        }

        return convertToDTO(history);
    }

    @Transactional(readOnly = true)
    public List<TicketHistoryResponseDTO> getHistoryByTicketId(Long ticketId) {

        return ticketHistoryRepository
                .findByTicket_TicketIdOrderByChangedAtAsc(ticketId)
                .stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    @Transactional
    public TicketHistory saveHistory(TicketHistory history) {

        return ticketHistoryRepository.save(history);
    }

    private TicketHistoryResponseDTO convertToDTO(TicketHistory history) {

        TicketHistoryResponseDTO dto = new TicketHistoryResponseDTO();

        dto.setHistoryId(history.getHistoryId());

        dto.setTicketId(history.getTicket().getTicketId());

        dto.setChangedByUserId(history.getChangedBy().getUserId());
        dto.setChangedByUserName(history.getChangedBy().getFullName());

        dto.setOldStatus(history.getOldStatus());
        dto.setNewStatus(history.getNewStatus());

        dto.setOldPriority(history.getOldPriority());
        dto.setNewPriority(history.getNewPriority());

        // Previous assigned agent details
        if (history.getOldAssignedTo() != null) {

            dto.setOldAssignedToId(history.getOldAssignedTo().getUserId());
            dto.setOldAssignedToName(history.getOldAssignedTo().getFullName());
        }

        // Newly assigned agent details
        if (history.getNewAssignedTo() != null) {

            dto.setNewAssignedToId(history.getNewAssignedTo().getUserId());
            dto.setNewAssignedToName(history.getNewAssignedTo().getFullName());
        }

        dto.setChangeDescription(history.getChangeDescription());

        dto.setChangedAt(history.getChangedAt());

        return dto;
    }
}
