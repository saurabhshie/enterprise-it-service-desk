
package itsm_service_desk.dashboard;

public class CategoryStatisticsDTO {

    private String categoryName;
    private long ticketCount;

    public CategoryStatisticsDTO() {
    }

    public CategoryStatisticsDTO(String categoryName, long ticketCount) {
        this.categoryName = categoryName;
        this.ticketCount = ticketCount;
    }

    public String getCategoryName() {
        return categoryName;
    }

    public void setCategoryName(String categoryName) {
        this.categoryName = categoryName;
    }

    public long getTicketCount() {
        return ticketCount;
    }

    public void setTicketCount(long ticketCount) {
        this.ticketCount = ticketCount;
    }
}
