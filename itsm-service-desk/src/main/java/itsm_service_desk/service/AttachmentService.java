
package itsm_service_desk.service;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.List;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import itsm_service_desk.dto.AttachmentResponseDTO;
import itsm_service_desk.entity.Attachment;
import itsm_service_desk.entity.Ticket;
import itsm_service_desk.entity.User;
import itsm_service_desk.repository.AttachmentRepository;
import itsm_service_desk.repository.TicketRepository;

@Service
public class AttachmentService {

    private final AttachmentRepository attachmentRepository;
    private final TicketRepository ticketRepository;

    @Value("${app.attachment.upload-dir}")
    private String uploadDirectory;

    private static final long MAX_FILE_SIZE = 10 * 1024 * 1024;

    private static final Set<String> ALLOWED_EXTENSIONS = Set.of(
            "pdf", "png", "jpg", "jpeg", "gif",
            "txt", "csv",
            "doc", "docx",
            "xls", "xlsx",
            "ppt", "pptx",
            "zip"
    );

    public AttachmentService(
            AttachmentRepository attachmentRepository,
            TicketRepository ticketRepository) {

        this.attachmentRepository = attachmentRepository;
        this.ticketRepository = ticketRepository;
    }

    // Upload attachment to a ticket
    @Transactional
    public AttachmentResponseDTO uploadAttachment(
            Long ticketId,
            MultipartFile file,
            User uploader) {

        if (file == null || file.isEmpty()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Please select a file to upload."
            );
        }

        if (file.getSize() > MAX_FILE_SIZE) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "File size must not exceed 10 MB."
            );
        }

        Ticket ticket = ticketRepository.findById(ticketId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Ticket not found."
                ));

        validateTicketAccess(ticket, uploader);

        String originalFileName =
                StringUtils.cleanPath(file.getOriginalFilename() == null
                        ? ""
                        : file.getOriginalFilename());

        if (originalFileName.isBlank()
                || originalFileName.contains("..")
                || originalFileName.contains("/")
                || originalFileName.contains("\\")) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid file name."
            );
        }

        int dotIndex = originalFileName.lastIndexOf(".");

        if (dotIndex <= 0 || dotIndex == originalFileName.length() - 1) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "File must have a valid extension."
            );
        }

        String extension = originalFileName
                .substring(dotIndex + 1)
                .toLowerCase();

        if (!ALLOWED_EXTENSIONS.contains(extension)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "This file type is not allowed."
            );
        }

        Path storagePath = Paths.get(uploadDirectory)
                .toAbsolutePath()
                .normalize();

        String storedFileName =
                UUID.randomUUID() + "." + extension;

        Path targetPath = storagePath
                .resolve(storedFileName)
                .normalize();

        if (!targetPath.startsWith(storagePath)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid storage path."
            );
        }

        try {
            Files.createDirectories(storagePath);

            Files.copy(file.getInputStream(), targetPath);

            Attachment attachment = new Attachment();

            attachment.setTicket(ticket);
            attachment.setUploadedBy(uploader);
            attachment.setFileName(originalFileName);
            attachment.setFilePath(targetPath.toString());
            attachment.setFileType(file.getContentType());
            attachment.setFileSize(file.getSize());

            Attachment savedAttachment =
                    attachmentRepository.save(attachment);

            return convertToDTO(savedAttachment);

        } catch (IOException exception) {

            try {
                Files.deleteIfExists(targetPath);
            } catch (IOException ignored) {
                // Preserve the original upload error.
            }

            throw new ResponseStatusException(
                    HttpStatus.INTERNAL_SERVER_ERROR,
                    "Unable to store the uploaded file."
            );
        }
    }

    // Get attachments belonging to a particular ticket
    @Transactional(readOnly = true)
    public List<AttachmentResponseDTO> getAttachmentsByTicket(
            Long ticketId,
            User currentUser) {

        Ticket ticket = ticketRepository.findById(ticketId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Ticket not found."
                ));

        validateTicketAccess(ticket, currentUser);

        return attachmentRepository
                .findByTicket_TicketIdOrderByUploadedAtDesc(ticketId)
                .stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    // Get attachment metadata after checking access
    @Transactional(readOnly = true)
    public Attachment getAttachmentForDownload(
            Long attachmentId,
            User currentUser) {

        Attachment attachment = attachmentRepository
                .findById(attachmentId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Attachment not found."
                ));

        validateTicketAccess(
                attachment.getTicket(),
                currentUser
        );

        return attachment;
    }

    // Load stored file safely
    public Resource loadFile(Attachment attachment) {

        try {
            Path storagePath = Paths.get(uploadDirectory)
                    .toAbsolutePath()
                    .normalize();

            Path filePath = Paths.get(attachment.getFilePath())
                    .toAbsolutePath()
                    .normalize();

            if (!filePath.startsWith(storagePath)) {
                throw new ResponseStatusException(
                        HttpStatus.FORBIDDEN,
                        "Invalid attachment storage path."
                );
            }

            Resource resource = new UrlResource(filePath.toUri());

            if (!resource.exists() || !resource.isReadable()) {
                throw new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Stored file not found."
                );
            }

            return resource;

        } catch (IOException exception) {
            throw new ResponseStatusException(
                    HttpStatus.INTERNAL_SERVER_ERROR,
                    "Unable to read the attachment."
            );
        }
    }

    // Check whether the logged-in user can access this ticket
    private void validateTicketAccess(
            Ticket ticket,
            User currentUser) {

        String roleName = currentUser.getRole().getRoleName();

        if ("ADMIN".equals(roleName)) {
            return;
        }

        Long currentUserId = currentUser.getUserId();

        boolean isRequester =
                "REQUESTER".equals(roleName)
                && ticket.getCreatedBy() != null
                && ticket.getCreatedBy().getUserId()
                        .equals(currentUserId);

        boolean isAssignedAgent =
                "AGENT".equals(roleName)
                && ticket.getAssignedTo() != null
                && ticket.getAssignedTo().getUserId()
                        .equals(currentUserId);

        if (!isRequester && !isAssignedAgent) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "You do not have permission to access attachments for this ticket."
            );
        }

        if (!Boolean.TRUE.equals(currentUser.getIsActive())) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Your account is inactive."
            );
        }
    }

    // Convert Attachment entity into response DTO
    private AttachmentResponseDTO convertToDTO(
            Attachment attachment) {

        AttachmentResponseDTO dto = new AttachmentResponseDTO();

        dto.setAttachmentId(attachment.getAttachmentId());

        dto.setTicketId(
                attachment.getTicket().getTicketId()
        );

        dto.setFileName(attachment.getFileName());
        dto.setFileType(attachment.getFileType());
        dto.setFileSize(attachment.getFileSize());

        dto.setUploadedById(
                attachment.getUploadedBy().getUserId()
        );

        dto.setUploadedByName(
                attachment.getUploadedBy().getFullName()
        );

        dto.setUploadedAt(attachment.getUploadedAt());

        return dto;
    }
}
