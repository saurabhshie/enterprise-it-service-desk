
package itsm_service_desk.dashboard;

public class AgentWorkloadDTO {

    private Long agentId;
    private String agentName;

    private long totalAssignedTickets;
    private long openTickets;
    private long inProgressTickets;
    private long resolvedTickets;
    private long closedTickets;

    public AgentWorkloadDTO(
            Long agentId,
            String agentName,
            long totalAssignedTickets,
            long openTickets,
            long inProgressTickets,
            long resolvedTickets,
            long closedTickets) {

        this.agentId = agentId;
        this.agentName = agentName;
        this.totalAssignedTickets = totalAssignedTickets;
        this.openTickets = openTickets;
        this.inProgressTickets = inProgressTickets;
        this.resolvedTickets = resolvedTickets;
        this.closedTickets = closedTickets;
    }

    public Long getAgentId() {
        return agentId;
    }

    public String getAgentName() {
        return agentName;
    }

    public long getTotalAssignedTickets() {
        return totalAssignedTickets;
    }

    public long getOpenTickets() {
        return openTickets;
    }

    public long getInProgressTickets() {
        return inProgressTickets;
    }

    public long getResolvedTickets() {
        return resolvedTickets;
    }

    public long getClosedTickets() {
        return closedTickets;
    }
}
