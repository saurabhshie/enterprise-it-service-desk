package itsm_service_desk.service;

import java.util.List;

import org.springframework.stereotype.Service;

import itsm_service_desk.entity.Role;
import itsm_service_desk.repository.RoleRepository;

@Service
public class RoleService {

    private final RoleRepository roleRepository;

    public RoleService(RoleRepository roleRepository) {
        this.roleRepository = roleRepository;
    }

    // Get all roles
    public List<Role> getAllRoles() {
        return roleRepository.findAll();
    }

    // Get role by ID
    public Role getRoleById(Long id) {
        return roleRepository.findById(id).orElse(null);
    }

    // Save role
    public Role saveRole(Role role) {
        return roleRepository.save(role);
    }

}