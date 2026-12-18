
package itsm_service_desk.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import itsm_service_desk.entity.Attachment;

public interface AttachmentRepository extends JpaRepository<Attachment, Long> {

    // Get all attachments for a particular ticket
    List<Attachment> findByTicket_TicketIdOrderByUploadedAtDesc(Long ticketId);

    // Find a particular attachment belonging to a ticket
    Optional<Attachment> findByAttachmentIdAndTicket_TicketId(
            Long attachmentId, Long ticketId);
}
