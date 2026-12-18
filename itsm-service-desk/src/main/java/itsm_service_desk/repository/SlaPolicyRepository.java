
package itsm_service_desk.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import itsm_service_desk.entity.SlaPolicy;

public interface SlaPolicyRepository extends JpaRepository<SlaPolicy, Long> {

    Optional<SlaPolicy> findByPriority(String priority);

    Optional<SlaPolicy> findByPriorityAndIsActiveTrue(String priority);

}
