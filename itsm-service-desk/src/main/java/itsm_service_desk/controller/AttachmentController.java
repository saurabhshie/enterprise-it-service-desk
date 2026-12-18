
package itsm_service_desk.controller;

import java.nio.charset.StandardCharsets;
import java.util.List;

import org.springframework.core.io.Resource;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import itsm_service_desk.dto.AttachmentResponseDTO;
import itsm_service_desk.entity.Attachment;
import itsm_service_desk.security.CustomUserDetails;
import itsm_service_desk.service.AttachmentService;

@RestController
@RequestMapping("/api/attachments")
public class AttachmentController {

    private final AttachmentService attachmentService;

    public AttachmentController(AttachmentService attachmentService) {
        this.attachmentService = attachmentService;
    }

    // Upload attachment to a ticket
    @PostMapping(
            value = "/ticket/{ticketId}",
            consumes = MediaType.MULTIPART_FORM_DATA_VALUE
    )
    public ResponseEntity<AttachmentResponseDTO> uploadAttachment(
            @PathVariable Long ticketId,
            @RequestParam("file") MultipartFile file,
            @AuthenticationPrincipal CustomUserDetails userDetails) {

        AttachmentResponseDTO response =
                attachmentService.uploadAttachment(
                        ticketId,
                        file,
                        userDetails.getUser()
                );

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(response);
    }

    // Get all attachments belonging to a ticket
    @GetMapping("/ticket/{ticketId}")
    public ResponseEntity<List<AttachmentResponseDTO>> getAttachmentsByTicket(
            @PathVariable Long ticketId,
            @AuthenticationPrincipal CustomUserDetails userDetails) {

        List<AttachmentResponseDTO> attachments =
                attachmentService.getAttachmentsByTicket(
                        ticketId,
                        userDetails.getUser()
                );

        return ResponseEntity.ok(attachments);
    }

    // Download an attachment
    @GetMapping("/{id}/download")
    public ResponseEntity<Resource> downloadAttachment(
            @PathVariable Long id,
            @AuthenticationPrincipal CustomUserDetails userDetails) {

        Attachment attachment =
                attachmentService.getAttachmentForDownload(
                        id,
                        userDetails.getUser()
                );

        Resource resource =
                attachmentService.loadFile(attachment);

        ContentDisposition contentDisposition =
                ContentDisposition.attachment()
                        .filename(
                                attachment.getFileName(),
                                StandardCharsets.UTF_8
                        )
                        .build();

        return ResponseEntity.ok()
                .contentType(MediaType.APPLICATION_OCTET_STREAM)
                .contentLength(attachment.getFileSize())
                .header(
                        HttpHeaders.CONTENT_DISPOSITION,
                        contentDisposition.toString()
                )
                .body(resource);
    }
}
