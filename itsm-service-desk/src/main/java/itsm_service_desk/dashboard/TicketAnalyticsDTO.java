
package itsm_service_desk.dashboard;

import java.time.LocalDate;

public class TicketAnalyticsDTO {

    private LocalDate date;
    private long ticketCount;

    public TicketAnalyticsDTO() {
    }

    public TicketAnalyticsDTO(LocalDate date, long ticketCount) {
        this.date = date;
        this.ticketCount = ticketCount;
    }

    public LocalDate getDate() {
        return date;
    }

    public void setDate(LocalDate date) {
        this.date = date;
    }

    public long getTicketCount() {
        return ticketCount;
    }

    public void setTicketCount(long ticketCount) {
        this.ticketCount = ticketCount;
    }
}
