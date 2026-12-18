
package itsm_service_desk.controller;

import java.util.List;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import itsm_service_desk.entity.SlaPolicy;
import itsm_service_desk.service.SlaPolicyService;

@RestController
@RequestMapping("/api/sla-policies")
public class SlaPolicyController {

    private final SlaPolicyService slaPolicyService;

    public SlaPolicyController(SlaPolicyService slaPolicyService) {
        this.slaPolicyService = slaPolicyService;
    }

    // Get all SLA policies
    @GetMapping
    public List<SlaPolicy> getAllSlaPolicies() {
        return slaPolicyService.getAllSlaPolicies();
    }

    // Get SLA policy by ID
    @GetMapping("/{id}")
    public SlaPolicy getSlaPolicyById(@PathVariable Long id) {
        return slaPolicyService.getSlaPolicyById(id);
    }

    // Get SLA policy by priority
    @GetMapping("/priority/{priority}")
    public SlaPolicy getSlaPolicyByPriority(
            @PathVariable String priority) {
        return slaPolicyService.getSlaPolicyByPriority(priority);
    }

    // Create SLA policy - ADMIN only
    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping
    public SlaPolicy createSlaPolicy(@RequestBody SlaPolicy slaPolicy) {
        return slaPolicyService.saveSlaPolicy(slaPolicy);
    }

    // Update SLA policy - ADMIN only
    @PreAuthorize("hasRole('ADMIN')")
    @PutMapping("/{id}")
    public SlaPolicy updateSlaPolicy(
            @PathVariable Long id,
            @RequestBody SlaPolicy slaPolicy) {

        slaPolicy.setSlaId(id);

        return slaPolicyService.saveSlaPolicy(slaPolicy);
    }

    // Delete SLA policy - ADMIN only
    @PreAuthorize("hasRole('ADMIN')")
    @DeleteMapping("/{id}")
    public String deleteSlaPolicy(@PathVariable Long id) {
        slaPolicyService.deleteSlaPolicy(id);

        return "SLA policy deleted successfully.";
    }
}
