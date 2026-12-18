
package itsm_service_desk.repository;

import java.time.LocalDateTime;

import org.springframework.data.jpa.domain.Specification;

import itsm_service_desk.entity.Ticket;

public class TicketSpecification {

    private TicketSpecification() {
    }

    // Search by ticket title or ticket number
    public static Specification<Ticket> searchKeyword(String keyword) {

        return (root, query, criteriaBuilder) -> {

            if (keyword == null || keyword.isBlank()) {
                return criteriaBuilder.conjunction();
            }

            String searchValue = "%" + keyword.trim().toLowerCase() + "%";

            return criteriaBuilder.or(
                    criteriaBuilder.like(
                            criteriaBuilder.lower(root.get("title")),
                            searchValue
                    ),
                    criteriaBuilder.like(
                            criteriaBuilder.lower(root.get("ticketNumber")),
                            searchValue
                    )
            );
        };
    }

    // Filter by ticket status
    public static Specification<Ticket> hasStatus(String status) {

        return (root, query, criteriaBuilder) -> {

            if (status == null || status.isBlank()) {
                return criteriaBuilder.conjunction();
            }

            return criteriaBuilder.equal(
                    root.get("status"),
                    status.trim().toUpperCase()
            );
        };
    }

    // Filter by ticket priority
    public static Specification<Ticket> hasPriority(String priority) {

        return (root, query, criteriaBuilder) -> {

            if (priority == null || priority.isBlank()) {
                return criteriaBuilder.conjunction();
            }

            return criteriaBuilder.equal(
                    root.get("priority"),
                    priority.trim().toUpperCase()
            );
        };
    }

    // Filter by category ID
    public static Specification<Ticket> hasCategory(Long categoryId) {

        return (root, query, criteriaBuilder) -> {

            if (categoryId == null) {
                return criteriaBuilder.conjunction();
            }

            return criteriaBuilder.equal(
                    root.get("category").get("categoryId"),
                    categoryId
            );
        };
    }

    // Filter by creation date range
    public static Specification<Ticket> createdBetween(
            LocalDateTime startDate,
            LocalDateTime endDate) {

        return (root, query, criteriaBuilder) -> {

            if (startDate == null && endDate == null) {
                return criteriaBuilder.conjunction();
            }

            if (startDate != null && endDate != null) {
                return criteriaBuilder.between(
                        root.get("createdAt"),
                        startDate,
                        endDate
                );
            }

            if (startDate != null) {
                return criteriaBuilder.greaterThanOrEqualTo(
                        root.get("createdAt"),
                        startDate
                );
            }

            return criteriaBuilder.lessThanOrEqualTo(
                    root.get("createdAt"),
                    endDate
            );
        };
    }
}
