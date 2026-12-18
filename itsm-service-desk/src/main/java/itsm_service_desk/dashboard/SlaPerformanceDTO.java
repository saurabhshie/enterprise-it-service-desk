
package itsm_service_desk.dashboard;

public class SlaPerformanceDTO {

    private long totalResponseSlas;
    private long responseMet;
    private long responseBreached;
    private long responsePending;
    private double responseCompliancePercentage;

    private long totalResolutionSlas;
    private long resolutionMet;
    private long resolutionBreached;
    private long resolutionPending;
    private double resolutionCompliancePercentage;

    public SlaPerformanceDTO(
            long totalResponseSlas,
            long responseMet,
            long responseBreached,
            long responsePending,
            double responseCompliancePercentage,
            long totalResolutionSlas,
            long resolutionMet,
            long resolutionBreached,
            long resolutionPending,
            double resolutionCompliancePercentage) {

        this.totalResponseSlas = totalResponseSlas;
        this.responseMet = responseMet;
        this.responseBreached = responseBreached;
        this.responsePending = responsePending;
        this.responseCompliancePercentage = responseCompliancePercentage;

        this.totalResolutionSlas = totalResolutionSlas;
        this.resolutionMet = resolutionMet;
        this.resolutionBreached = resolutionBreached;
        this.resolutionPending = resolutionPending;
        this.resolutionCompliancePercentage = resolutionCompliancePercentage;
    }

    public long getTotalResponseSlas() {
        return totalResponseSlas;
    }

    public long getResponseMet() {
        return responseMet;
    }

    public long getResponseBreached() {
        return responseBreached;
    }

    public long getResponsePending() {
        return responsePending;
    }

    public double getResponseCompliancePercentage() {
        return responseCompliancePercentage;
    }

    public long getTotalResolutionSlas() {
        return totalResolutionSlas;
    }

    public long getResolutionMet() {
        return resolutionMet;
    }

    public long getResolutionBreached() {
        return resolutionBreached;
    }

    public long getResolutionPending() {
        return resolutionPending;
    }

    public double getResolutionCompliancePercentage() {
        return resolutionCompliancePercentage;
    }
}
