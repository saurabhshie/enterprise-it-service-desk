
package itsm_service_desk.controller;

import java.util.Map;
import java.util.Optional;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import jakarta.validation.Valid;
import itsm_service_desk.dto.LoginRequestDTO;
import itsm_service_desk.dto.LoginResponseDTO;
import itsm_service_desk.dto.PasswordResetRequestDTO;
import itsm_service_desk.dto.ResetPasswordDTO;
import itsm_service_desk.entity.User;
import itsm_service_desk.repository.UserRepository;
import itsm_service_desk.security.CustomUserDetails;
import itsm_service_desk.security.JwtUtil;
import itsm_service_desk.service.PasswordResetService;

@RestController
@RequestMapping("/api/auth")
public class AuthenticationController {

    private final AuthenticationManager authenticationManager;
    private final JwtUtil jwtUtil;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final PasswordResetService passwordResetService;

    public AuthenticationController(
            AuthenticationManager authenticationManager,
            JwtUtil jwtUtil,
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            PasswordResetService passwordResetService) {

        this.authenticationManager = authenticationManager;
        this.jwtUtil = jwtUtil;
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.passwordResetService = passwordResetService;
    }

    // User login
    @PostMapping("/login")
    public ResponseEntity<?> login(
            @Valid @RequestBody LoginRequestDTO request) {

        try {

            Authentication authentication =
                    authenticationManager.authenticate(
                        new UsernamePasswordAuthenticationToken(
                            request.getEmail(),
                            request.getPassword()
                        )
                    );

            CustomUserDetails userDetails =
                    (CustomUserDetails) authentication.getPrincipal();

            String token =
                    jwtUtil.generateToken(userDetails.getUsername());

            String role = userDetails.getAuthorities()
                    .iterator()
                    .next()
                    .getAuthority()
                    .replace("ROLE_", "");

            LoginResponseDTO response = new LoginResponseDTO(
                    token,
                    "Bearer",
                    userDetails.getUsername(),
                    role
            );

            return ResponseEntity.ok(response);

        } catch (AuthenticationException exception) {

            Optional<User> optionalUser =
                    userRepository.findByEmail(request.getEmail());

            if (optionalUser.isPresent()) {

                User user = optionalUser.get();

                boolean passwordMatches =
                        passwordEncoder.matches(
                                request.getPassword(),
                                user.getPassword()
                        );

                if (passwordMatches) {

                    String approvalStatus =
                            user.getApprovalStatus();

                    if ("PENDING".equalsIgnoreCase(approvalStatus)) {
                        return ResponseEntity
                                .status(HttpStatus.UNAUTHORIZED)
                                .body(Map.of(
                                    "message",
                                    "Your account is waiting for Admin approval. Please try again after your account has been approved."
                                ));
                    }

                    if ("REJECTED".equalsIgnoreCase(approvalStatus)) {
                        return ResponseEntity
                                .status(HttpStatus.UNAUTHORIZED)
                                .body(Map.of(
                                    "message",
                                    "Your registration has been rejected. Please contact IT support for assistance."
                                ));
                    }

                    if (!Boolean.TRUE.equals(user.getIsActive())) {
                        return ResponseEntity
                                .status(HttpStatus.UNAUTHORIZED)
                                .body(Map.of(
                                    "message",
                                    "Your account is inactive. Please contact the administrator."
                                ));
                    }
                }
            }

            return ResponseEntity
                    .status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of(
                        "message",
                        "Invalid email or password. Please try again."
                    ));
        }
    }

    // Request password reset
    @PostMapping("/forgot-password")
    public ResponseEntity<?> forgotPassword(
            @Valid @RequestBody PasswordResetRequestDTO request) {

        passwordResetService.requestPasswordReset(
                request.getEmail());

        return ResponseEntity.ok(Map.of(
                "message",
                "If an account exists with that email, a password reset link has been sent."
        ));
    }

    // Reset password
    @PostMapping("/reset-password")
    public ResponseEntity<?> resetPassword(
            @Valid @RequestBody ResetPasswordDTO request) {

        passwordResetService.resetPassword(
                request.getToken(),
                request.getNewPassword());

        return ResponseEntity.ok(Map.of(
                "message",
                "Password has been reset successfully. Please log in with your new password."
        ));
    }
}
