
package itsm_service_desk.service;

import java.time.LocalDateTime;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.http.HttpStatus;
import org.springframework.mail.MailException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import itsm_service_desk.dto.TicketResponseDTO;
import itsm_service_desk.entity.Category;
import itsm_service_desk.entity.SlaPolicy;
import itsm_service_desk.entity.Ticket;
import itsm_service_desk.entity.TicketHistory;
import itsm_service_desk.entity.User;
import itsm_service_desk.enums.TicketStatus;
import itsm_service_desk.repository.CategoryRepository;
import itsm_service_desk.repository.SlaPolicyRepository;
import itsm_service_desk.repository.TicketRepository;
import itsm_service_desk.repository.TicketSpecification;
import itsm_service_desk.repository.UserRepository;

@Service
public class TicketService {

    private static final Logger logger =
            LoggerFactory.getLogger(TicketService.class);

    private final TicketRepository ticketRepository;
    private final CategoryRepository categoryRepository;
    private final UserRepository userRepository;
    private final SlaPolicyRepository slaPolicyRepository;
    private final TicketHistoryService ticketHistoryService;
    private final EmailService emailService;
    private final NotificationService notificationService;

    public TicketService(
            TicketRepository ticketRepository,
            CategoryRepository categoryRepository,
            UserRepository userRepository,
            SlaPolicyRepository slaPolicyRepository,
            TicketHistoryService ticketHistoryService,
            EmailService emailService,
            NotificationService notificationService) {

        this.ticketRepository = ticketRepository;
        this.categoryRepository = categoryRepository;
        this.userRepository = userRepository;
        this.slaPolicyRepository = slaPolicyRepository;
        this.ticketHistoryService = ticketHistoryService;
        this.emailService = emailService;
        this.notificationService = notificationService;
    }

    // Get all tickets
    @Transactional(readOnly = true)
    public List<TicketResponseDTO> getAllTickets() {

        return ticketRepository.findAll()
                .stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    // Get ticket by ID
    @Transactional(readOnly = true)
    public TicketResponseDTO getTicketById(Long id) {

        Ticket ticket = ticketRepository.findById(id).orElse(null);

        if (ticket == null) {
            return null;
        }

        return convertToDTO(ticket);
    }

    // Get ticket by ticket number
    @Transactional(readOnly = true)
    public TicketResponseDTO getTicketByNumber(String ticketNumber) {

        Ticket ticket = ticketRepository.findByTicketNumber(ticketNumber);

        if (ticket == null) {
            return null;
        }

        return convertToDTO(ticket);
    }

    // Get tickets by status
    @Transactional(readOnly = true)
    public List<TicketResponseDTO> getTicketsByStatus(String status) {

        return ticketRepository.findByStatus(status)
                .stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    // Get tickets by priority
    @Transactional(readOnly = true)
    public List<TicketResponseDTO> getTicketsByPriority(String priority) {

        return ticketRepository.findByPriority(priority)
                .stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    // Get tickets created by a particular requester
    @Transactional(readOnly = true)
    public List<TicketResponseDTO> getTicketsByCreator(Long userId) {

        return ticketRepository.findByCreatedBy_UserId(userId)
                .stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    // Get tickets assigned to a particular agent
    @Transactional(readOnly = true)
    public List<TicketResponseDTO> getTicketsByAssignedAgent(Long userId) {

        return ticketRepository.findByAssignedTo_UserId(userId)
                .stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    // ADVANCED SEARCH, FILTERING, PAGINATION AND SORTING
    @Transactional(readOnly = true)
    public Page<TicketResponseDTO> searchTickets(
            String keyword,
            String status,
            String priority,
            Long categoryId,
            LocalDateTime startDate,
            LocalDateTime endDate,
            int page,
            int size,
            String sortBy,
            String sortDirection) {

        if (page < 0) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Page number cannot be negative"
            );
        }

        if (size < 1 || size > 100) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Page size must be between 1 and 100"
            );
        }

        if (startDate != null && endDate != null
                && startDate.isAfter(endDate)) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Start date cannot be after end date"
            );
        }

        Set<String> allowedSortFields = Set.of(
                "ticketId",
                "ticketNumber",
                "title",
                "priority",
                "status",
                "createdAt",
                "updatedAt"
        );

        if (sortBy == null || sortBy.isBlank()) {
            sortBy = "createdAt";
        }

        if (!allowedSortFields.contains(sortBy)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid sorting field"
            );
        }

        Sort.Direction direction;

        try {
            direction = sortDirection == null
                    || sortDirection.isBlank()
                    ? Sort.Direction.DESC
                    : Sort.Direction.fromString(sortDirection);

        } catch (IllegalArgumentException exception) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Sort direction must be ASC or DESC"
            );
        }

        Pageable pageable = PageRequest.of(
                page,
                size,
                Sort.by(direction, sortBy)
        );

        Specification<Ticket> specification =
                Specification.where(
                        TicketSpecification.searchKeyword(keyword)
                )
                .and(TicketSpecification.hasStatus(status))
                .and(TicketSpecification.hasPriority(priority))
                .and(TicketSpecification.hasCategory(categoryId))
                .and(TicketSpecification.createdBetween(
                        startDate,
                        endDate
                ));

        Page<Ticket> ticketPage = ticketRepository.findAll(
                specification,
                pageable
        );

        return ticketPage.map(this::convertToDTO);
    }

    // Save ticket and automatically assign SLA policy
    @Transactional
    public TicketResponseDTO saveTicket(Ticket ticket) {

        if (ticket.getCategory() == null
                || ticket.getCategory().getCategoryId() == null) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Category ID is required"
            );
        }

        Long categoryId = ticket.getCategory().getCategoryId();

        Category category = categoryRepository.findById(categoryId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Invalid category ID"
                ));

        ticket.setCategory(category);

        if (ticket.getPriority() == null
                || ticket.getPriority().isBlank()) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Ticket priority is required"
            );
        }

        String priority = ticket.getPriority()
                .trim()
                .toUpperCase();

        ticket.setPriority(priority);

        SlaPolicy slaPolicy = slaPolicyRepository
                .findByPriorityAndIsActiveTrue(priority)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "No active SLA policy found for priority: " + priority
                ));

        ticket.setSlaPolicy(slaPolicy);

        ticket.setResponseSlaStatus("PENDING");
        ticket.setResolutionSlaStatus("PENDING");
        ticket.setResolutionSlaCompletedAt(null);

        if (ticket.getTicketNumber() == null
                || ticket.getTicketNumber().isBlank()) {

            String uniqueNumber = UUID.randomUUID()
                    .toString()
                    .replace("-", "")
                    .substring(0, 20)
                    .toUpperCase();

            ticket.setTicketNumber("TKT-" + uniqueNumber);
        }

        Ticket savedTicket = ticketRepository.save(ticket);

        LocalDateTime createdTime = savedTicket.getCreatedAt();

        LocalDateTime responseDeadline = createdTime.plusMinutes(
                slaPolicy.getResponseTimeMinutes()
        );

        LocalDateTime resolutionDeadline = createdTime.plusMinutes(
                slaPolicy.getResolutionTimeMinutes()
        );

        savedTicket.setResponseDeadline(responseDeadline);
        savedTicket.setResolutionDeadline(resolutionDeadline);

        Ticket updatedTicket = ticketRepository.save(savedTicket);

        // AUDIT TRAIL: Record ticket creation
        TicketHistory history = new TicketHistory();

        history.setTicket(updatedTicket);
        history.setChangedBy(updatedTicket.getCreatedBy());
        history.setNewStatus(updatedTicket.getStatus());
        history.setNewPriority(updatedTicket.getPriority());
        history.setChangeDescription("Ticket created");

        ticketHistoryService.saveHistory(history);

        // Send email notification to requester
        String subject = "ITSM Service Desk - Ticket Created";

        String body = "Hello "
                + updatedTicket.getCreatedBy().getFullName()
                + ",\n\n"
                + "Your support ticket has been created successfully.\n\n"
                + "Ticket Number: " + updatedTicket.getTicketNumber() + "\n"
                + "Title: " + updatedTicket.getTitle() + "\n"
                + "Priority: " + updatedTicket.getPriority() + "\n"
                + "Status: " + updatedTicket.getStatus() + "\n\n"
                + "Our support team will review your request.\n\n"
                + "Regards,\nITSM Service Desk";

        sendEmailSafely(
                updatedTicket.getCreatedBy().getEmail(),
                subject,
                body
        );

        return convertToDTO(updatedTicket);
    }

    // Assign ticket to an AGENT and record assignment history
    @Transactional
    public TicketResponseDTO assignTicketToAgent(
            Long ticketId,
            Long agentId,
            Long assignedByUserId) {

        Ticket ticket = ticketRepository.findById(ticketId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Ticket not found"
                ));

        User previousAgent = ticket.getAssignedTo();

        User agent = userRepository.findById(agentId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "User not found"
                ));

        User assignedBy = userRepository.findById(assignedByUserId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Admin user not found"
                ));

        if (!"AGENT".equals(agent.getRole().getRoleName())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Selected user is not an AGENT"
            );
        }

        ticket.setAssignedTo(agent);

        Ticket updatedTicket = ticketRepository.save(ticket);

        // AUDIT TRAIL: Record assignment and reassignment
        TicketHistory history = new TicketHistory();

        history.setTicket(updatedTicket);
        history.setChangedBy(assignedBy);
        history.setOldAssignedTo(previousAgent);
        history.setNewAssignedTo(agent);

        if (previousAgent == null) {

            history.setChangeDescription(
                    "Ticket assigned to " + agent.getFullName()
            );

        } else {

            history.setChangeDescription(
                    "Ticket reassigned from " + previousAgent.getFullName()
                    + " to " + agent.getFullName()
            );
        }

        ticketHistoryService.saveHistory(history);

        // IN-APP NOTIFICATIONS
        Set<Long> notifiedUserIds = new HashSet<>();

        String notificationTitle = previousAgent == null
                ? "New Ticket Assigned"
                : "Ticket Reassigned";

        String agentMessage = "Ticket " + updatedTicket.getTicketNumber()
                + " - " + updatedTicket.getTitle()
                + " has been assigned to you.";

        createTicketNotification(
                agent,
                assignedBy,
                updatedTicket,
                notificationTitle,
                agentMessage,
                notifiedUserIds
        );

        String requesterMessage = "Ticket "
                + updatedTicket.getTicketNumber()
                + " - " + updatedTicket.getTitle()
                + " has been assigned to "
                + agent.getFullName() + ".";

        createTicketNotification(
                updatedTicket.getCreatedBy(),
                assignedBy,
                updatedTicket,
                notificationTitle,
                requesterMessage,
                notifiedUserIds
        );

        if (previousAgent != null
                && !previousAgent.getUserId().equals(agent.getUserId())) {

            String previousAgentMessage = "Ticket "
                    + updatedTicket.getTicketNumber()
                    + " - " + updatedTicket.getTitle()
                    + " has been reassigned to "
                    + agent.getFullName() + ".";

            createTicketNotification(
                    previousAgent,
                    assignedBy,
                    updatedTicket,
                    "Ticket Reassigned",
                    previousAgentMessage,
                    notifiedUserIds
            );
        }

        // Send assignment email notification
        String subject = "ITSM Service Desk - Ticket Assigned";

        String body = "Hello,\n\n"
                + "A ticket has been assigned to an agent.\n\n"
                + "Ticket Number: " + updatedTicket.getTicketNumber() + "\n"
                + "Title: " + updatedTicket.getTitle() + "\n"
                + "Assigned Agent: " + agent.getFullName() + "\n"
                + "Status: " + updatedTicket.getStatus() + "\n\n"
                + "Regards,\nITSM Service Desk";

        sendTicketParticipantsEmail(
                updatedTicket,
                subject,
                body
        );

        return convertToDTO(updatedTicket);
    }

    // Update ticket status and automatically save history
    @Transactional
    public TicketResponseDTO updateTicketStatus(
            Long ticketId,
            String newStatus,
            Long changedByUserId) {

        Ticket ticket = ticketRepository.findById(ticketId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Ticket not found"
                ));

        String oldStatus = ticket.getStatus();

        User changedBy = userRepository.findById(changedByUserId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "User who changed the ticket not found"
                ));

        // Normalize the requested status
        if (newStatus != null) {
            newStatus = newStatus.trim().toUpperCase();
        }

        // Get the role of the logged-in user
        String userRole = changedBy.getRole() != null
                ? changedBy.getRole().getRoleName()
                : "";

        // SECURITY RULE:
        // Only ADMIN can change a ticket status to CLOSED.
        if (TicketStatus.CLOSED.equals(newStatus)
                && !"ADMIN".equalsIgnoreCase(userRole)) {

            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Only Admin can close a ticket. Agents are not allowed to close tickets."
            );
        }

        // Validate ticket status
        if (!TicketStatus.OPEN.equals(newStatus)
                && !TicketStatus.IN_PROGRESS.equals(newStatus)
                && !TicketStatus.RESOLVED.equals(newStatus)
                && !TicketStatus.CLOSED.equals(newStatus)) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid ticket status"
            );
        }

        // Validate status transition
        boolean validTransition =
                (TicketStatus.OPEN.equals(oldStatus)
                        && TicketStatus.IN_PROGRESS.equals(newStatus))
                ||
                (TicketStatus.IN_PROGRESS.equals(oldStatus)
                        && TicketStatus.RESOLVED.equals(newStatus))
                ||
                (TicketStatus.RESOLVED.equals(oldStatus)
                        && TicketStatus.CLOSED.equals(newStatus))
                ||
                ((TicketStatus.RESOLVED.equals(oldStatus)
                        || TicketStatus.CLOSED.equals(oldStatus))
                        && TicketStatus.OPEN.equals(newStatus));

        if (!validTransition) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid status transition"
            );
        }

        ticket.setStatus(newStatus);

        if (TicketStatus.RESOLVED.equals(newStatus)) {

            LocalDateTime resolvedTime = LocalDateTime.now();

            ticket.setResolvedAt(resolvedTime);
            ticket.setClosedAt(null);
            ticket.setResolutionSlaCompletedAt(resolvedTime);

            if (ticket.getResolutionDeadline() == null) {
                ticket.setResolutionSlaStatus("PENDING");

            } else if (!resolvedTime.isAfter(
                    ticket.getResolutionDeadline())) {

                ticket.setResolutionSlaStatus("MET");

            } else {
                ticket.setResolutionSlaStatus("BREACHED");
            }
        }

        if (TicketStatus.CLOSED.equals(newStatus)) {
            ticket.setClosedAt(LocalDateTime.now());
        }

        if (TicketStatus.OPEN.equals(newStatus)) {
            ticket.setResolvedAt(null);
            ticket.setClosedAt(null);
            ticket.setResolutionSlaCompletedAt(null);

            if (ticket.getResolutionDeadline() != null
                    && LocalDateTime.now().isAfter(
                            ticket.getResolutionDeadline())) {

                ticket.setResolutionSlaStatus("BREACHED");

            } else {
                ticket.setResolutionSlaStatus("PENDING");
            }
        }

        Ticket updatedTicket = ticketRepository.save(ticket);

        // AUDIT TRAIL: Record status change
        TicketHistory history = new TicketHistory();

        history.setTicket(updatedTicket);
        history.setChangedBy(changedBy);
        history.setOldStatus(oldStatus);
        history.setNewStatus(newStatus);

        history.setChangeDescription(
                "Ticket status changed from " + oldStatus + " to " + newStatus
        );

        ticketHistoryService.saveHistory(history);

        // IN-APP NOTIFICATIONS
        Set<Long> notifiedUserIds = new HashSet<>();

        String notificationTitle = "Ticket Status Updated";

        String requesterMessage = "Ticket "
                + updatedTicket.getTicketNumber()
                + " - " + updatedTicket.getTitle()
                + " status changed from " + oldStatus
                + " to " + newStatus + ".";

        createTicketNotification(
                updatedTicket.getCreatedBy(),
                changedBy,
                updatedTicket,
                notificationTitle,
                requesterMessage,
                notifiedUserIds
        );

        String agentMessage = "Ticket "
                + updatedTicket.getTicketNumber()
                + " - " + updatedTicket.getTitle()
                + " status changed from " + oldStatus
                + " to " + newStatus + ".";

        createTicketNotification(
                updatedTicket.getAssignedTo(),
                changedBy,
                updatedTicket,
                notificationTitle,
                agentMessage,
                notifiedUserIds
        );

        // Send status change email notification
        String subject = "ITSM Service Desk - Ticket Status Updated";

        String body = "Hello,\n\n"
                + "The status of your ticket has been updated.\n\n"
                + "Ticket Number: " + updatedTicket.getTicketNumber() + "\n"
                + "Title: " + updatedTicket.getTitle() + "\n"
                + "Previous Status: " + oldStatus + "\n"
                + "New Status: " + newStatus + "\n\n"
                + "Regards,\nITSM Service Desk";

        sendTicketParticipantsEmail(
                updatedTicket,
                subject,
                body
        );

        return convertToDTO(updatedTicket);
    }

    // Create an in-app notification without notifying the actor
    // and without creating duplicate notifications for the same user.
    private void createTicketNotification(
            User recipient,
            User actor,
            Ticket ticket,
            String title,
            String message,
            Set<Long> notifiedUserIds) {

        if (recipient == null || recipient.getUserId() == null) {
            return;
        }

        Long recipientId = recipient.getUserId();

        if (actor != null
                && recipientId.equals(actor.getUserId())) {
            return;
        }

        if (!notifiedUserIds.add(recipientId)) {
            return;
        }

        notificationService.createNotification(
                recipientId,
                ticket.getTicketId(),
                title,
                message
        );
    }

    // Get ticket by ID and verify ownership or assignment
    @Transactional(readOnly = true)
    public TicketResponseDTO getTicketByIdForUser(Long ticketId, Long userId) {

        Ticket ticket = ticketRepository.findById(ticketId).orElse(null);

        if (ticket == null) {
            return null;
        }

        boolean isCreator =
                ticket.getCreatedBy().getUserId().equals(userId);

        boolean isAssignedAgent =
                ticket.getAssignedTo() != null
                && ticket.getAssignedTo().getUserId().equals(userId);

        if (isCreator || isAssignedAgent) {
            return convertToDTO(ticket);
        }

        return null;
    }

    // Get ticket by ticket number and verify ownership or assignment
    @Transactional(readOnly = true)
    public TicketResponseDTO getTicketByNumberForUser(
            String ticketNumber, Long userId) {

        Ticket ticket = ticketRepository.findByTicketNumber(ticketNumber);

        if (ticket == null) {
            return null;
        }

        boolean isCreator =
                ticket.getCreatedBy().getUserId().equals(userId);

        boolean isAssignedAgent =
                ticket.getAssignedTo() != null
                && ticket.getAssignedTo().getUserId().equals(userId);

        if (isCreator || isAssignedAgent) {
            return convertToDTO(ticket);
        }

        return null;
    }

    // Get tickets by status created by a requester
    @Transactional(readOnly = true)
    public List<TicketResponseDTO> getTicketsByStatusAndCreator(
            String status, Long userId) {

        return ticketRepository
                .findByStatusAndCreatedBy_UserId(status, userId)
                .stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    // Get tickets by status assigned to an agent
    @Transactional(readOnly = true)
    public List<TicketResponseDTO> getTicketsByStatusAndAssignedAgent(
            String status, Long userId) {

        return ticketRepository
                .findByStatusAndAssignedTo_UserId(status, userId)
                .stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    // Get tickets by priority created by a requester
    @Transactional(readOnly = true)
    public List<TicketResponseDTO> getTicketsByPriorityAndCreator(
            String priority, Long userId) {

        return ticketRepository
                .findByPriorityAndCreatedBy_UserId(priority, userId)
                .stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    // Get tickets by priority assigned to an agent
    @Transactional(readOnly = true)
    public List<TicketResponseDTO> getTicketsByPriorityAndAssignedAgent(
            String priority, Long userId) {

        return ticketRepository
                .findByPriorityAndAssignedTo_UserId(priority, userId)
                .stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    // Calculate response SLA status
    private String calculateResponseSlaStatus(Ticket ticket) {

        if (ticket.getResponseDeadline() == null) {
            return "PENDING";
        }

        if (ticket.getFirstResponseAt() != null) {

            if (!ticket.getFirstResponseAt()
                    .isAfter(ticket.getResponseDeadline())) {
                return "MET";
            }

            return "BREACHED";
        }

        if (LocalDateTime.now().isAfter(ticket.getResponseDeadline())) {
            return "BREACHED";
        }

        return "PENDING";
    }

    // Calculate resolution SLA status
    private String calculateResolutionSlaStatus(Ticket ticket) {

        if (ticket.getResolutionDeadline() == null) {
            return "PENDING";
        }

        if (ticket.getResolutionSlaCompletedAt() != null) {

            if (!ticket.getResolutionSlaCompletedAt()
                    .isAfter(ticket.getResolutionDeadline())) {
                return "MET";
            }

            return "BREACHED";
        }

        if (LocalDateTime.now().isAfter(ticket.getResolutionDeadline())) {
            return "BREACHED";
        }

        return "PENDING";
    }

    // Convert Ticket Entity into TicketResponseDTO
    private TicketResponseDTO convertToDTO(Ticket ticket) {

        TicketResponseDTO dto = new TicketResponseDTO();

        dto.setTicketId(ticket.getTicketId());
        dto.setTicketNumber(ticket.getTicketNumber());
        dto.setTitle(ticket.getTitle());
        dto.setDescription(ticket.getDescription());
        dto.setPriority(ticket.getPriority());
        dto.setStatus(ticket.getStatus());

        // Creator details
        dto.setCreatedById(ticket.getCreatedBy().getUserId());
        dto.setCreatedByName(ticket.getCreatedBy().getFullName());
        dto.setCreatedByEmail(ticket.getCreatedBy().getEmail());

        // Assigned agent details
        if (ticket.getAssignedTo() != null) {
            dto.setAssignedToId(ticket.getAssignedTo().getUserId());
            dto.setAssignedToName(ticket.getAssignedTo().getFullName());
        }

        // Category details
        if (ticket.getCategory() != null) {
            dto.setCategoryId(ticket.getCategory().getCategoryId());
            dto.setCategoryName(ticket.getCategory().getCategoryName());
        }

        // SLA details
        if (ticket.getSlaPolicy() != null) {
            dto.setSlaId(ticket.getSlaPolicy().getSlaId());
            dto.setSlaName(ticket.getSlaPolicy().getSlaName());
        }

        dto.setResponseDeadline(ticket.getResponseDeadline());
        dto.setResolutionDeadline(ticket.getResolutionDeadline());
        dto.setFirstResponseAt(ticket.getFirstResponseAt());

        dto.setResponseSlaStatus(calculateResponseSlaStatus(ticket));

        dto.setResolutionSlaStatus(
                calculateResolutionSlaStatus(ticket)
        );

        dto.setResolutionSlaCompletedAt(
                ticket.getResolutionSlaCompletedAt()
        );

        dto.setCreatedAt(ticket.getCreatedAt());
        dto.setUpdatedAt(ticket.getUpdatedAt());
        dto.setResolvedAt(ticket.getResolvedAt());
        dto.setClosedAt(ticket.getClosedAt());

        return dto;
    }

    // Send email safely without interrupting ticket operations
    private void sendEmailSafely(
            String to,
            String subject,
            String body) {

        if (to == null || to.isBlank()) {
            logger.warn("Email notification skipped because recipient email is missing.");
            return;
        }

        try {
            emailService.sendEmail(to, subject, body);
            logger.info("Email notification sent successfully to {}", to);

        } catch (MailException exception) {
            logger.error(
                    "Failed to send email notification to {}: {}",
                    to,
                    exception.getMessage()
            );
        }
    }

    // Send email to requester and assigned agent
    private void sendTicketParticipantsEmail(
            Ticket ticket,
            String subject,
            String body) {

        if (ticket.getCreatedBy() != null) {
            sendEmailSafely(
                    ticket.getCreatedBy().getEmail(),
                    subject,
                    body
            );
        }

        if (ticket.getAssignedTo() != null) {

            String agentEmail = ticket.getAssignedTo().getEmail();

            String requesterEmail = ticket.getCreatedBy() != null
                    ? ticket.getCreatedBy().getEmail()
                    : null;

            if (agentEmail != null
                    && !agentEmail.equalsIgnoreCase(requesterEmail)) {

                sendEmailSafely(
                        agentEmail,
                        subject,
                        body
                );
            }
        }
    }
}
