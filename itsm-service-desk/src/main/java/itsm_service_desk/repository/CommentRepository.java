package itsm_service_desk.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import itsm_service_desk.entity.Comment;

public interface CommentRepository extends JpaRepository<Comment, Long> {

    // Get comments belonging to a particular ticket
    List<Comment> findByTicket_TicketIdOrderByCreatedAtAsc(Long ticketId);
}