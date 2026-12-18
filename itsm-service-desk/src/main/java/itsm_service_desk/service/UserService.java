
package itsm_service_desk.service;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.server.ResponseStatusException;

import itsm_service_desk.entity.User;
import itsm_service_desk.entity.Role;
import itsm_service_desk.repository.UserRepository;
import itsm_service_desk.repository.RoleRepository;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final PasswordEncoder passwordEncoder;

    public UserService(
            UserRepository userRepository,
            RoleRepository roleRepository,
            PasswordEncoder passwordEncoder) {

        this.userRepository = userRepository;
        this.roleRepository = roleRepository;
        this.passwordEncoder = passwordEncoder;
    }

    // Get role by ID
    @Transactional(readOnly = true)
    public Role getRoleById(Long id) {
        return roleRepository.findById(id).orElse(null);
    }

    // Get all users
    @Transactional(readOnly = true)
    public List<User> getAllUsers() {
        return userRepository.findAll();
    }

    // Get user by ID
    @Transactional(readOnly = true)
    public User getUserById(Long id) {
        return userRepository.findById(id).orElse(null);
    }

    // Find user by email
    @Transactional(readOnly = true)
    public User getUserByEmail(String email) {
        return userRepository.findByEmail(email).orElse(null);
    }

    // Check whether email already exists
    @Transactional(readOnly = true)
    public boolean emailExists(String email) {
        return userRepository.existsByEmail(email);
    }

    // Save user with BCrypt password encryption
    @Transactional
    public User saveUser(User user) {
        user.setPassword(passwordEncoder.encode(user.getPassword()));
        return userRepository.save(user);
    }

    // Admin creates ADMIN or AGENT accounts
    @Transactional
    public User createManagedUser(
            String fullName,
            String email,
            String password,
            Long roleId,
            String department) {

        if (userRepository.existsByEmail(email)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Email already registered");
        }

        Role role = roleRepository.findById(roleId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Invalid role ID"));

        String roleName = role.getRoleName();

        if (!"ADMIN".equalsIgnoreCase(roleName)
                && !"AGENT".equalsIgnoreCase(roleName)) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Admin can create only ADMIN or AGENT accounts");
        }

        if ("AGENT".equalsIgnoreCase(roleName)
                && (department == null || department.isBlank())) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Department is required when creating an AGENT account");
        }

        User user = new User();
        user.setFullName(fullName.trim());
        user.setEmail(email.trim());
        user.setPassword(password);
        user.setRole(role);

        if (department != null && !department.isBlank()) {
            user.setDepartment(department.trim());
        }

        user.setApprovalStatus("APPROVED");
        user.setIsActive(true);

        return saveUser(user);
    }

    // Get all users waiting for Admin approval
    @Transactional(readOnly = true)
    public List<User> getPendingUsers() {
        return userRepository.findByApprovalStatus("PENDING");
    }

    // Approve a pending employee registration
    @Transactional
    public User approveUser(Long userId) {

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "User not found"));

        if (user.getRole() == null
                || !"REQUESTER".equalsIgnoreCase(
                        user.getRole().getRoleName())) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Only REQUESTER accounts can be approved through this process");
        }

        if (!"PENDING".equalsIgnoreCase(user.getApprovalStatus())) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Only pending registrations can be approved");
        }

        user.setApprovalStatus("APPROVED");

        return userRepository.save(user);
    }

    // Reject a pending employee registration
    @Transactional
    public User rejectUser(Long userId) {

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "User not found"));

        if (user.getRole() == null
                || !"REQUESTER".equalsIgnoreCase(
                        user.getRole().getRoleName())) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Only REQUESTER accounts can be rejected through this process");
        }

        if (!"PENDING".equalsIgnoreCase(user.getApprovalStatus())) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Only pending registrations can be rejected");
        }

        user.setApprovalStatus("REJECTED");

        return userRepository.save(user);
    }

    // Change role of an existing approved user - ADMIN only at controller
    @Transactional
    public User updateUserRole(
            Long userId,
            String newRoleName,
            String currentAdminEmail) {

        User targetUser = userRepository.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "User not found"));

        // Prevent changing the currently logged-in Admin's own role
        if (targetUser.getEmail().equalsIgnoreCase(currentAdminEmail)) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "You cannot change your own role");
        }

        // Only active and approved accounts can be promoted or reassigned
        if (!Boolean.TRUE.equals(targetUser.getIsActive())
                || !"APPROVED".equalsIgnoreCase(
                        targetUser.getApprovalStatus())) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Only active and approved users can have their roles changed");
        }

        Role newRole = roleRepository.findByRoleNameIgnoreCase(
                newRoleName.trim())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Requested role does not exist"));

        String currentRoleName = targetUser.getRole().getRoleName();
        String requestedRoleName = newRole.getRoleName();

        // No change required
        if (currentRoleName.equalsIgnoreCase(requestedRoleName)) {
            return targetUser;
        }

        // Prevent removing the last remaining Admin
        if ("ADMIN".equalsIgnoreCase(currentRoleName)
                && !"ADMIN".equalsIgnoreCase(requestedRoleName)) {

            long adminCount = userRepository
                    .findByRole_RoleName("ADMIN")
                    .size();

            if (adminCount <= 1) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Cannot remove the last Admin from the system");
            }
        }

        targetUser.setRole(newRole);

        return userRepository.save(targetUser);
    }
}
