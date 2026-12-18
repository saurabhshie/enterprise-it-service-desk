
package itsm_service_desk.controller;

import java.util.List;
import java.util.stream.Collectors;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import jakarta.validation.Valid;

import itsm_service_desk.dto.UserRequestDTO;
import itsm_service_desk.dto.AdminUserRequestDTO;
import itsm_service_desk.dto.UserResponseDTO;
import itsm_service_desk.dto.RoleUpdateRequestDTO;
import itsm_service_desk.entity.Role;
import itsm_service_desk.entity.User;
import itsm_service_desk.exception.DuplicateEmailException;
import itsm_service_desk.service.UserService;

@RestController
@RequestMapping("/api/users")
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    // Get all users - ADMIN only
    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping
    public List<UserResponseDTO> getAllUsers() {

        return userService.getAllUsers()
                .stream()
                .map(this::convertToResponseDTO)
                .collect(Collectors.toList());
    }

    // Get user by ID - ADMIN only
    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping("/{id}")
    public UserResponseDTO getUserById(@PathVariable Long id) {

        User user = userService.getUserById(id);

        if (user == null) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND, "User not found");
        }

        return convertToResponseDTO(user);
    }

    // Public registration - always creates PENDING REQUESTER account
    @PostMapping
    public ResponseEntity<UserResponseDTO> createUser(
            @Valid @RequestBody UserRequestDTO userRequestDTO) {

        if (userService.emailExists(userRequestDTO.getEmail())) {
            throw new DuplicateEmailException("Email already registered");
        }

        User user = new User();

        user.setFullName(userRequestDTO.getFullName());
        user.setEmail(userRequestDTO.getEmail());
        user.setPassword(userRequestDTO.getPassword());
        user.setDepartment(userRequestDTO.getDepartment());

        // Public registration always creates REQUESTER
        Role role = userService.getRoleById(3L);

        if (role == null) {
            throw new ResponseStatusException(
                    HttpStatus.INTERNAL_SERVER_ERROR,
                    "REQUESTER role not found in database");
        }

        user.setRole(role);
        user.setApprovalStatus("PENDING");
        user.setIsActive(true);

        User savedUser = userService.saveUser(user);

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(convertToResponseDTO(savedUser));
    }

    // Admin creates ADMIN or AGENT account
    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping("/admin")
    public ResponseEntity<UserResponseDTO> createManagedUser(
            @Valid @RequestBody AdminUserRequestDTO request) {

        User savedUser = userService.createManagedUser(
                request.getFullName(),
                request.getEmail(),
                request.getPassword(),
                request.getRoleId(),
                request.getDepartment()
        );

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(convertToResponseDTO(savedUser));
    }

    // Get all pending registrations - ADMIN only
    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping("/pending")
    public List<UserResponseDTO> getPendingUsers() {

        return userService.getPendingUsers()
                .stream()
                .map(this::convertToResponseDTO)
                .collect(Collectors.toList());
    }

    // Approve pending registration - ADMIN only
    @PreAuthorize("hasRole('ADMIN')")
    @PutMapping("/{id}/approve")
    public ResponseEntity<UserResponseDTO> approveUser(
            @PathVariable Long id) {

        User approvedUser = userService.approveUser(id);

        return ResponseEntity.ok(
                convertToResponseDTO(approvedUser));
    }

    // Reject pending registration - ADMIN only
    @PreAuthorize("hasRole('ADMIN')")
    @PutMapping("/{id}/reject")
    public ResponseEntity<UserResponseDTO> rejectUser(
            @PathVariable Long id) {

        User rejectedUser = userService.rejectUser(id);

        return ResponseEntity.ok(
                convertToResponseDTO(rejectedUser));
    }

    // Change existing user's role - ADMIN only
    @PreAuthorize("hasRole('ADMIN')")
    @PutMapping("/{id}/role")
    public ResponseEntity<UserResponseDTO> updateUserRole(
            @PathVariable Long id,
            @Valid @RequestBody RoleUpdateRequestDTO request,
            Authentication authentication) {

        User updatedUser = userService.updateUserRole(
                id,
                request.getRoleName(),
                authentication.getName()
        );

        return ResponseEntity.ok(
                convertToResponseDTO(updatedUser));
    }

    // Convert User entity into UserResponseDTO
    private UserResponseDTO convertToResponseDTO(User user) {

        UserResponseDTO responseDTO = new UserResponseDTO();

        responseDTO.setUserId(user.getUserId());
        responseDTO.setFullName(user.getFullName());
        responseDTO.setEmail(user.getEmail());
        responseDTO.setDepartment(user.getDepartment());
        responseDTO.setApprovalStatus(user.getApprovalStatus());

        if (user.getRole() != null) {
            responseDTO.setRoleName(user.getRole().getRoleName());
        }

        return responseDTO;
    }
}
