
package itsm_service_desk.service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import itsm_service_desk.dto.CommentResponseDTO;
import itsm_service_desk.entity.Comment;
import itsm_service_desk.entity.Ticket;
import itsm_service_desk.entity.User;
import itsm_service_desk.repository.CommentRepository;
import itsm_service_desk.repository.TicketRepository;
import itsm_service_desk.repository.UserRepository;

@Service
public class CommentService {

    private final CommentRepository commentRepository;
    private final TicketRepository ticketRepository;
    private final UserRepository userRepository;

    public CommentService(
            CommentRepository commentRepository,
            TicketRepository ticketRepository,
            UserRepository userRepository) {

        this.commentRepository = commentRepository;
        this.ticketRepository = ticketRepository;
        this.userRepository = userRepository;
    }

    // Get all comments
    @Transactional(readOnly = true)
    public List<CommentResponseDTO> getAllComments() {
        return commentRepository.findAll()
                .stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    // Get comment by ID
    @Transactional(readOnly = true)
    public CommentResponseDTO getCommentById(Long id) {

        Comment comment = commentRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Comment not found"
                ));

        return convertToDTO(comment);
    }

    // Add comment to a ticket
    @Transactional
    public CommentResponseDTO addComment(
            Long ticketId,
            Long userId,
            String commentText) {

        // Validate comment text
        if (commentText == null || commentText.trim().isEmpty()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Comment cannot be empty"
            );
        }

        // Find ticket
        Ticket ticket = ticketRepository.findById(ticketId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Ticket not found"
                ));

        // Find logged-in user
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "User not found"
                ));

        // Check ticket access
        boolean isAdmin =
                "ADMIN".equals(user.getRole().getRoleName());

        boolean isCreator =
                ticket.getCreatedBy().getUserId().equals(userId);

        boolean isAssignedAgent =
                ticket.getAssignedTo() != null
                && ticket.getAssignedTo().getUserId().equals(userId);

        if (!isAdmin && !isCreator && !isAssignedAgent) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "You are not allowed to comment on this ticket"
            );
        }

        // Create comment
        Comment comment = new Comment();
        comment.setCommentText(commentText.trim());
        comment.setTicket(ticket);
        comment.setUser(user);

        // Record first response only from ADMIN or AGENT
        String roleName = user.getRole().getRoleName();

        if (("ADMIN".equals(roleName) || "AGENT".equals(roleName))
                && ticket.getFirstResponseAt() == null) {

            ticket.setFirstResponseAt(LocalDateTime.now());

            ticketRepository.save(ticket);
        }

        // Save comment
        Comment savedComment = commentRepository.save(comment);

        return convertToDTO(savedComment);
    }

    // Get comments for a particular ticket
    @Transactional(readOnly = true)
    public List<CommentResponseDTO> getCommentsByTicketId(
            Long ticketId,
            Long userId) {

        // Find ticket
        Ticket ticket = ticketRepository.findById(ticketId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Ticket not found"
                ));

        // Find logged-in user
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "User not found"
                ));

        // Check ticket access
        boolean isAdmin =
                "ADMIN".equals(user.getRole().getRoleName());

        boolean isCreator =
                ticket.getCreatedBy().getUserId().equals(userId);

        boolean isAssignedAgent =
                ticket.getAssignedTo() != null
                && ticket.getAssignedTo().getUserId().equals(userId);

        if (!isAdmin && !isCreator && !isAssignedAgent) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "You are not allowed to view comments for this ticket"
            );
        }

        return commentRepository
                .findByTicket_TicketIdOrderByCreatedAtAsc(ticketId)
                .stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    // Convert Comment Entity into CommentResponseDTO
    private CommentResponseDTO convertToDTO(Comment comment) {

        CommentResponseDTO dto = new CommentResponseDTO();

        dto.setCommentId(comment.getCommentId());
        dto.setCommentText(comment.getCommentText());
        dto.setTicketId(comment.getTicket().getTicketId());
        dto.setUserId(comment.getUser().getUserId());
        dto.setUserName(comment.getUser().getFullName());
        dto.setCreatedAt(comment.getCreatedAt());

        return dto;
    }
}
