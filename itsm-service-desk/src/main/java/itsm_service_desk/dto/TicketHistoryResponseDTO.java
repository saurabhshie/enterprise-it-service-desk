
package itsm_service_desk.dto;

import java.time.LocalDateTime;

public class TicketHistoryResponseDTO {

    private Long historyId;

    private Long ticketId;

    private Long changedByUserId;

    private String changedByUserName;

    private String oldStatus;

    private String newStatus;

    private String oldPriority;

    private String newPriority;

    // Previous assigned agent details
    private Long oldAssignedToId;

    private String oldAssignedToName;

    // Newly assigned agent details
    private Long newAssignedToId;

    private String newAssignedToName;

    private String changeDescription;

    private LocalDateTime changedAt;

    public TicketHistoryResponseDTO() {
    }

    public Long getHistoryId() {
        return historyId;
    }

    public void setHistoryId(Long historyId) {
        this.historyId = historyId;
    }

    public Long getTicketId() {
        return ticketId;
    }

    public void setTicketId(Long ticketId) {
        this.ticketId = ticketId;
    }

    public Long getChangedByUserId() {
        return changedByUserId;
    }

    public void setChangedByUserId(Long changedByUserId) {
        this.changedByUserId = changedByUserId;
    }

    public String getChangedByUserName() {
        return changedByUserName;
    }

    public void setChangedByUserName(String changedByUserName) {
        this.changedByUserName = changedByUserName;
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

    public Long getOldAssignedToId() {
        return oldAssignedToId;
    }

    public void setOldAssignedToId(Long oldAssignedToId) {
        this.oldAssignedToId = oldAssignedToId;
    }

    public String getOldAssignedToName() {
        return oldAssignedToName;
    }

    public void setOldAssignedToName(String oldAssignedToName) {
        this.oldAssignedToName = oldAssignedToName;
    }

    public Long getNewAssignedToId() {
        return newAssignedToId;
    }

    public void setNewAssignedToId(Long newAssignedToId) {
        this.newAssignedToId = newAssignedToId;
    }

    public String getNewAssignedToName() {
        return newAssignedToName;
    }

    public void setNewAssignedToName(String newAssignedToName) {
        this.newAssignedToName = newAssignedToName;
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
