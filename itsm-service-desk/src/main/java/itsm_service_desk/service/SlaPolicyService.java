
package itsm_service_desk.service;

import java.util.List;

import org.springframework.stereotype.Service;

import itsm_service_desk.entity.SlaPolicy;
import itsm_service_desk.repository.SlaPolicyRepository;

@Service
public class SlaPolicyService {

    private final SlaPolicyRepository slaPolicyRepository;

    public SlaPolicyService(SlaPolicyRepository slaPolicyRepository) {
        this.slaPolicyRepository = slaPolicyRepository;
    }

    // Get all SLA policies
    public List<SlaPolicy> getAllSlaPolicies() {
        return slaPolicyRepository.findAll();
    }

    // Get SLA policy by ID
    public SlaPolicy getSlaPolicyById(Long id) {
        return slaPolicyRepository.findById(id).orElse(null);
    }

    // Get SLA policy by priority
    public SlaPolicy getSlaPolicyByPriority(String priority) {
        return slaPolicyRepository.findByPriority(priority).orElse(null);
    }

    // Save SLA policy
    public SlaPolicy saveSlaPolicy(SlaPolicy slaPolicy) {
        return slaPolicyRepository.save(slaPolicy);
    }

    // Delete SLA policy
    public void deleteSlaPolicy(Long id) {
        slaPolicyRepository.deleteById(id);
    }
}
