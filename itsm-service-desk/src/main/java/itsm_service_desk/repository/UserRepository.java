
package itsm_service_desk.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.EntityGraph;

import itsm_service_desk.entity.User;

public interface UserRepository extends JpaRepository<User, Long> {

    // Find user by email and load role
    @EntityGraph(attributePaths = "role")
    Optional<User> findByEmail(String email);

    // Find user by ID and load role
    @EntityGraph(attributePaths = "role")
    @Override
    Optional<User> findById(Long id);

    // Check whether email already exists
    boolean existsByEmail(String email);

    // Find all users and load their roles
    @EntityGraph(attributePaths = "role")
    @Override
    List<User> findAll();

    // Dashboard: Find users by role name
    @EntityGraph(attributePaths = "role")
    List<User> findByRole_RoleName(String roleName);

    // Find users waiting for Admin approval
    @EntityGraph(attributePaths = "role")
    List<User> findByApprovalStatus(String approvalStatus);
}
