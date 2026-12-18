
package itsm_service_desk.entity;

import java.time.LocalDateTime;

import jakarta.persistence.*;

@Entity
@Table(name = "ticket_history")
public class TicketHistory {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "history_id")
    private Long historyId;

    // Ticket whose history is being recorded
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "ticket_id", nullable = false)
    private Ticket ticket;

    // User who performed the action
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "changed_by", nullable = false)
    private User changedBy;

    // Previous ticket status
    @Column(name = "old_status", length = 30)
    private String oldStatus;

    // New ticket status
    @Column(name = "new_status", length = 30)
    private String newStatus;

    // Previous ticket priority
    @Column(name = "old_priority", length = 20)
    private String oldPriority;

    // New ticket priority
    @Column(name = "new_priority", length = 20)
    private String newPriority;

    // Previously assigned agent
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "old_assigned_to")
    private User oldAssignedTo;

    // Newly assigned agent
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "new_assigned_to")
    private User newAssignedTo;

    // Description of the change
    @Column(name = "change_description", columnDefinition = "TEXT")
    private String changeDescription;

    // Date and time of the change
    @Column(name = "changed_at", nullable = false, updatable = false)
    private LocalDateTime changedAt;

    public TicketHistory() {
    }

    @PrePersist
    public void onCreate() {
        if (changedAt == null) {
            changedAt = LocalDateTime.now();
        }
    }

    // Getters and Setters

    public Long getHistoryId() {
        return historyId;
    }

    public void setHistoryId(Long historyId) {
        this.historyId = historyId;
    }

    public Ticket getTicket() {
        return ticket;
    }

    public void setTicket(Ticket ticket) {
        this.ticket = ticket;
    }

    public User getChangedBy() {
        return changedBy;
    }

    public void setChangedBy(User changedBy) {
        this.changedBy = changedBy;
    }

    public String getOldStatus() {
        return oldStatus;
    }

    public void setOldStatus(String oldStatus) {
        this.oldStatus = oldStatus;
    }

    public String getNewStatus() {
        return newStatus;
    }

    public void setNewStatus(String newStatus) {
        this.newStatus = newStatus;
    }

    public String getOldPriority() {
        return oldPriority;
    }

    public void setOldPriority(String oldPriority) {
        this.oldPriority = oldPriority;
    }

    public String getNewPriority() {
        return newPriority;
    }

    public void setNewPriority(String newPriority) {
        this.newPriority = newPriority;
    }

    public User getOldAssignedTo() {
        return oldAssignedTo;
    }

    public void setOldAssignedTo(User oldAssignedTo) {
        this.oldAssignedTo = oldAssignedTo;
    }

    public User getNewAssignedTo() {
        return newAssignedTo;
    }

    public void setNewAssignedTo(User newAssignedTo) {
        this.newAssignedTo = newAssignedTo;
    }

    public String getChangeDescription() {
        return changeDescription;
    }

    public void setChangeDescription(String changeDescription) {
        this.changeDescription = changeDescription;
    }

    public LocalDateTime getChangedAt() {
        return changedAt;
    }

    public void setChangedAt(LocalDateTime changedAt) {
        this.changedAt = changedAt;
    }
}
