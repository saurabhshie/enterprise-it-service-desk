
package itsm_service_desk.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

public class RoleUpdateRequestDTO {

    @NotBlank(message = "Role name is required")
    @Pattern(
        regexp = "(?i)^(ADMIN|AGENT|REQUESTER)$",
        message = "Role must be ADMIN, AGENT or REQUESTER"
    )
    private String roleName;

    public String getRoleName() {
        return roleName;
    }

    public void setRoleName(String roleName) {
        this.roleName = roleName;
    }
}
