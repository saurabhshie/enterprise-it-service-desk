
package itsm_service_desk.service;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.Base64;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import itsm_service_desk.entity.PasswordResetToken;
import itsm_service_desk.entity.User;
import itsm_service_desk.repository.PasswordResetTokenRepository;
import itsm_service_desk.repository.UserRepository;

@Service
public class PasswordResetService {

    private final PasswordResetTokenRepository tokenRepository;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final EmailService emailService;

    private final SecureRandom secureRandom = new SecureRandom();

    private static final int TOKEN_EXPIRY_MINUTES = 15;

    @Value("${app.frontend.url}")
    private String frontendUrl;

    public PasswordResetService(
            PasswordResetTokenRepository tokenRepository,
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            EmailService emailService) {

        this.tokenRepository = tokenRepository;
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.emailService = emailService;
    }

    // Request password reset
    @Transactional
    public void requestPasswordReset(String email) {

        Optional<User> optionalUser =
                userRepository.findByEmail(email.trim());

        // Do not reveal whether an email exists
        if (optionalUser.isEmpty()) {
            return;
        }

        User user = optionalUser.get();

        // Remove any previous reset token
        tokenRepository.deleteByUser_UserId(user.getUserId());

        // Execute DELETE before inserting a new token
        tokenRepository.flush();

        // Generate secure random token
        byte[] randomBytes = new byte[32];
        secureRandom.nextBytes(randomBytes);

        String rawToken = Base64.getUrlEncoder()
                .withoutPadding()
                .encodeToString(randomBytes);

        // Store only the SHA-256 hash
        String tokenHash = hashToken(rawToken);

        PasswordResetToken resetToken =
                new PasswordResetToken();

        resetToken.setUser(user);
        resetToken.setTokenHash(tokenHash);

        resetToken.setExpiryDate(
                LocalDateTime.now()
                        .plusMinutes(TOKEN_EXPIRY_MINUTES));

        resetToken.setUsed(false);

        tokenRepository.save(resetToken);

        // Send reset link
        String resetLink = frontendUrl
                + "/reset-password?token="
                + rawToken;

        String subject =
                "IT Service Desk - Password Reset";

        String body =
                "Hello " + user.getFullName() + ",\n\n"
                + "We received a request to reset your password.\n\n"
                + "Click the link below to reset your password:\n"
                + resetLink + "\n\n"
                + "This link expires in 15 minutes and can only be used once.\n\n"
                + "If you did not request this reset, please ignore this email.\n\n"
                + "Regards,\n"
                + "IT Service Desk Team";

        emailService.sendEmail(
                user.getEmail(),
                subject,
                body);
    }

    // Reset password using token
    @Transactional
    public void resetPassword(
            String rawToken,
            String newPassword) {

        if (rawToken == null || rawToken.isBlank()) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid or expired password reset link");
        }

        String tokenHash = hashToken(rawToken);

        PasswordResetToken resetToken =
                tokenRepository.findByTokenHash(tokenHash)
                        .orElseThrow(() ->
                                new ResponseStatusException(
                                        HttpStatus.BAD_REQUEST,
                                        "Invalid or expired password reset link"));

        // Check whether token was already used
        if (Boolean.TRUE.equals(resetToken.getUsed())) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid or expired password reset link");
        }

        // Check token expiration
        if (resetToken.getExpiryDate()
                .isBefore(LocalDateTime.now())) {

            tokenRepository.delete(resetToken);
            tokenRepository.flush();

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid or expired password reset link");
        }

        User user = resetToken.getUser();

        // Encrypt new password using BCrypt
        user.setPassword(
                passwordEncoder.encode(newPassword));

        userRepository.save(user);

        // Mark token as used
        resetToken.setUsed(true);

        tokenRepository.save(resetToken);
    }

    // Generate SHA-256 hash
    private String hashToken(String token) {

        try {

            MessageDigest digest =
                    MessageDigest.getInstance("SHA-256");

            byte[] hash = digest.digest(
                    token.getBytes(StandardCharsets.UTF_8));

            return Base64.getEncoder()
                    .encodeToString(hash);

        } catch (NoSuchAlgorithmException exception) {

            throw new IllegalStateException(
                    "SHA-256 algorithm is not available",
                    exception);
        }
    }
}
