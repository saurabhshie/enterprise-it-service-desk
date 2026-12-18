
package itsm_service_desk.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import itsm_service_desk.entity.PasswordResetToken;

public interface PasswordResetTokenRepository
        extends JpaRepository<PasswordResetToken, Long> {

    Optional<PasswordResetToken> findByTokenHash(String tokenHash);

    Optional<PasswordResetToken> findByUser_UserId(Long userId);

    void deleteByUser_UserId(Long userId);
}
