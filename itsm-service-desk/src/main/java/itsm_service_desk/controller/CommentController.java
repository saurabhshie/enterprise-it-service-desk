
package itsm_service_desk.controller;

import java.util.List;

import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import itsm_service_desk.dto.CommentResponseDTO;
import itsm_service_desk.security.CustomUserDetails;
import itsm_service_desk.service.CommentService;

@RestController
@RequestMapping("/api/comments")
public class CommentController {

    private final CommentService commentService;

    public CommentController(CommentService commentService) {
        this.commentService = commentService;
    }

    // Get all comments
    @GetMapping
    public List<CommentResponseDTO> getAllComments() {
        return commentService.getAllComments();
    }

    // Get comment by ID
    @GetMapping("/{id}")
    public CommentResponseDTO getCommentById(@PathVariable Long id) {
        return commentService.getCommentById(id);
    }

    // Add comment to a ticket
    @PostMapping("/ticket/{ticketId}")
    public CommentResponseDTO addComment(
            @PathVariable Long ticketId,
            @RequestBody CommentResponseDTO comment,
            @AuthenticationPrincipal CustomUserDetails userDetails) {

        Long userId = userDetails.getUser().getUserId();

        return commentService.addComment(
                ticketId,
                userId,
                comment.getCommentText()
        );
    }

    // Get comments for a particular ticket
    @GetMapping("/ticket/{ticketId}")
    public List<CommentResponseDTO> getCommentsByTicketId(
            @PathVariable Long ticketId,
            @AuthenticationPrincipal CustomUserDetails userDetails) {

        Long userId = userDetails.getUser().getUserId();

        return commentService.getCommentsByTicketId(
                ticketId,
                userId
        );
    }
}
