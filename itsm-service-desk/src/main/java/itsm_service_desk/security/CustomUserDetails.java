
package itsm_service_desk.security;

import java.util.Collection;
import java.util.Collections;

import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

import itsm_service_desk.entity.User;

public class CustomUserDetails implements UserDetails {

    private final User user;

    // Constructor
    public CustomUserDetails(User user) {
        this.user = user;
    }

    // Return user roles
    @Override
    public Collection<? extends GrantedAuthority> getAuthorities() {

        String roleName = user.getRole().getRoleName();

        return Collections.singletonList(
                new SimpleGrantedAuthority("ROLE_" + roleName)
        );
    }

    // Return encrypted password
    @Override
    public String getPassword() {
        return user.getPassword();
    }

    // Return email as username
    @Override
    public String getUsername() {
        return user.getEmail();
    }

    // Check account expiry
    @Override
    public boolean isAccountNonExpired() {
        return true;
    }

    // Check account lock
    @Override
    public boolean isAccountNonLocked() {
        return true;
    }

    // Check password expiry
    @Override
    public boolean isCredentialsNonExpired() {
        return true;
    }

    // Check whether user is active and approved by Admin
    @Override
    public boolean isEnabled() {

        return Boolean.TRUE.equals(user.getIsActive())
                && "APPROVED".equalsIgnoreCase(user.getApprovalStatus());
    }

    // Return original User entity
    public User getUser() {
        return user;
    }

}
