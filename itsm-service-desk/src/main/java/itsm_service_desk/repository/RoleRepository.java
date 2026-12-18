
package itsm_service_desk.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import itsm_service_desk.entity.Role;

public interface RoleRepository extends JpaRepository<Role, Long> {

    Optional<Role> findByRoleNameIgnoreCase(String roleName);

}
