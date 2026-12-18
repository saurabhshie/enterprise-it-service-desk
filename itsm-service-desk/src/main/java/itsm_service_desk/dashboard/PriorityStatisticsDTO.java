
package itsm_service_desk.dashboard;

public class PriorityStatisticsDTO {

    private long lowPriority;
    private long mediumPriority;
    private long highPriority;
    private long criticalPriority;

    public PriorityStatisticsDTO() {
    }

    public PriorityStatisticsDTO(
            long lowPriority,
            long mediumPriority,
            long highPriority,
            long criticalPriority) {

        this.lowPriority = lowPriority;
        this.mediumPriority = mediumPriority;
        this.highPriority = highPriority;
        this.criticalPriority = criticalPriority;
    }

    public long getLowPriority() {
        return lowPriority;
    }

    public void setLowPriority(long lowPriority) {
        this.lowPriority = lowPriority;
    }

    public long getMediumPriority() {
        return mediumPriority;
    }

    public void setMediumPriority(long mediumPriority) {
        this.mediumPriority = mediumPriority;
    }

    public long getHighPriority() {
        return highPriority;
    }

    public void setHighPriority(long highPriority) {
        this.highPriority = highPriority;
    }

    public long getCriticalPriority() {
        return criticalPriority;
    }

    public void setCriticalPriority(long criticalPriority) {
        this.criticalPriority = criticalPriority;
    }
}
