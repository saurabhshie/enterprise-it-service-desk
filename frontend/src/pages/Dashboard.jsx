
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  Ticket,
  Clock3,
  RefreshCw,
  CheckCircle2,
  Plus,
  ArrowUpRight,
  Users,
  Layers,
  ShieldCheck,
  AlertTriangle,
  CalendarDays,
  Activity
} from "lucide-react";

import "../Dashboard.css";

const API_BASE_URL = "http://localhost:8080/api";

function Dashboard() {
  const navigate = useNavigate();

  const [dashboardData, setDashboardData] = useState({
    totalTickets: 0,
    openTickets: 0,
    inProgressTickets: 0,
    resolvedTickets: 0,
    closedTickets: 0
  });

  const [priorityStatistics, setPriorityStatistics] = useState({
    lowPriority: 0,
    mediumPriority: 0,
    highPriority: 0,
    criticalPriority: 0
  });

  const [categoryStatistics, setCategoryStatistics] = useState([]);
  const [agentWorkload, setAgentWorkload] = useState([]);

  const [slaPerformance, setSlaPerformance] = useState({
    totalResponseSlas: 0,
    responseMet: 0,
    responseBreached: 0,
    responsePending: 0,
    responseCompliancePercentage: 0,
    totalResolutionSlas: 0,
    resolutionMet: 0,
    resolutionBreached: 0,
    resolutionPending: 0,
    resolutionCompliancePercentage: 0
  });

  const [ticketAnalytics, setTicketAnalytics] = useState([]);
  const [recentTickets, setRecentTickets] = useState([]);

  const [isLoading, setIsLoading] = useState(true);
  const [analyticsLoading, setAnalyticsLoading] = useState(true);
  const [priorityLoading, setPriorityLoading] = useState(true);
  const [categoryLoading, setCategoryLoading] = useState(true);
  const [agentLoading, setAgentLoading] = useState(true);
  const [slaLoading, setSlaLoading] = useState(true);

  const [apiError, setApiError] = useState("");
  const [analyticsError, setAnalyticsError] = useState("");
  const [priorityError, setPriorityError] = useState("");
  const [categoryError, setCategoryError] = useState("");
  const [agentError, setAgentError] = useState("");
  const [slaError, setSlaError] = useState("");

  const userEmail = localStorage.getItem("userEmail") || "User";
  const storedRole = localStorage.getItem("userRole") || "";

  const userRole = storedRole.replace(/^ROLE_/, "").toUpperCase();

  const isAdmin = userRole === "ADMIN";
  const isAgent = userRole === "AGENT";
  const isRequester = userRole === "REQUESTER";

  const displayName = userEmail
    .split("@")[0]
    .split(/[._-]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");

  const getAuthHeaders = () => {
    const token = localStorage.getItem("token");
    const tokenType = localStorage.getItem("tokenType") || "Bearer";

    return {
      Authorization: `${tokenType} ${token}`,
      "Content-Type": "application/json"
    };
  };

  const handleUnauthorized = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("tokenType");
    localStorage.removeItem("userEmail");
    localStorage.removeItem("userRole");

    navigate("/login", { replace: true });
  };

  const fetchApiData = async (endpoint) => {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      method: "GET",
      headers: getAuthHeaders()
    });

    const responseText = await response.text();

    let responseData = {};

    try {
      responseData = responseText ? JSON.parse(responseText) : {};
    } catch {
      throw new Error("Invalid response received from the server.");
    }

    if (response.status === 401) {
      handleUnauthorized();
      throw new Error("Your session has expired. Please log in again.");
    }

    if (!response.ok) {
      throw new Error(
        responseData.message ||
        responseData.detail ||
        responseData.error ||
        `Unable to load ${endpoint}.`
      );
    }

    return responseData;
  };

  const calculateTicketStatistics = (tickets) => {
    const countByStatus = (status) =>
      tickets.filter(
        (ticket) =>
          String(ticket.status || "").toUpperCase() === status
      ).length;

    setDashboardData({
      totalTickets: tickets.length,
      openTickets: countByStatus("OPEN"),
      inProgressTickets: countByStatus("IN_PROGRESS"),
      resolvedTickets: countByStatus("RESOLVED"),
      closedTickets: countByStatus("CLOSED")
    });
  };

  const fetchUserTickets = async () => {
    try {
      setIsLoading(true);
      setApiError("");

      const token = localStorage.getItem("token");

      if (!token) {
        navigate("/login", { replace: true });
        return;
      }

      const responseData = await fetchApiData("/tickets");

      const tickets = Array.isArray(responseData)
        ? responseData
        : Array.isArray(responseData.content)
          ? responseData.content
          : [];

      if (!isAdmin) {
        calculateTicketStatistics(tickets);
      }

      const sortedTickets = [...tickets].sort((a, b) => {
        return (
          new Date(b.createdAt || 0).getTime() -
          new Date(a.createdAt || 0).getTime()
        );
      });

      setRecentTickets(sortedTickets.slice(0, 5));

    } catch (error) {
      console.error("User tickets API error:", error);

      if (error instanceof TypeError) {
        setApiError(
          "Unable to connect to the backend server. Please check whether Spring Boot is running."
        );
      } else {
        setApiError(error.message || "Unable to load tickets.");
      }

    } finally {
      setIsLoading(false);
    }
  };

  const fetchDashboardSummary = async () => {
    try {
      setApiError("");

      const responseData = await fetchApiData("/dashboard/summary");

      setDashboardData({
        totalTickets: responseData.totalTickets ?? 0,
        openTickets: responseData.openTickets ?? 0,
        inProgressTickets: responseData.inProgressTickets ?? 0,
        resolvedTickets: responseData.resolvedTickets ?? 0,
        closedTickets: responseData.closedTickets ?? 0
      });

    } catch (error) {
      console.error("Dashboard summary API error:", error);
      setApiError(error.message || "Unable to load dashboard statistics.");
    }
  };

  const fetchPriorityStatistics = async () => {
    try {
      setPriorityLoading(true);
      setPriorityError("");

      const responseData = await fetchApiData("/dashboard/priority");

      setPriorityStatistics({
        lowPriority: responseData.lowPriority ?? 0,
        mediumPriority: responseData.mediumPriority ?? 0,
        highPriority: responseData.highPriority ?? 0,
        criticalPriority: responseData.criticalPriority ?? 0
      });

    } catch (error) {
      console.error("Priority statistics API error:", error);
      setPriorityError(error.message || "Unable to load priority statistics.");
    } finally {
      setPriorityLoading(false);
    }
  };

  const fetchCategoryStatistics = async () => {
    try {
      setCategoryLoading(true);
      setCategoryError("");

      const responseData = await fetchApiData("/dashboard/category");

      setCategoryStatistics(
        Array.isArray(responseData) ? responseData : []
      );

    } catch (error) {
      console.error("Category statistics API error:", error);
      setCategoryError(error.message || "Unable to load category statistics.");
    } finally {
      setCategoryLoading(false);
    }
  };

  const fetchAgentWorkload = async () => {
    try {
      setAgentLoading(true);
      setAgentError("");

      const responseData = await fetchApiData("/dashboard/agent-workload");

      setAgentWorkload(
        Array.isArray(responseData) ? responseData : []
      );

    } catch (error) {
      console.error("Agent workload API error:", error);
      setAgentError(error.message || "Unable to load agent workload.");
    } finally {
      setAgentLoading(false);
    }
  };

  const fetchSlaPerformance = async () => {
    try {
      setSlaLoading(true);
      setSlaError("");

      const responseData = await fetchApiData("/dashboard/sla-performance");

      setSlaPerformance({
        totalResponseSlas: responseData.totalResponseSlas ?? 0,
        responseMet: responseData.responseMet ?? 0,
        responseBreached: responseData.responseBreached ?? 0,
        responsePending: responseData.responsePending ?? 0,
        responseCompliancePercentage:
          responseData.responseCompliancePercentage ?? 0,
        totalResolutionSlas: responseData.totalResolutionSlas ?? 0,
        resolutionMet: responseData.resolutionMet ?? 0,
        resolutionBreached: responseData.resolutionBreached ?? 0,
        resolutionPending: responseData.resolutionPending ?? 0,
        resolutionCompliancePercentage:
          responseData.resolutionCompliancePercentage ?? 0
      });

    } catch (error) {
      console.error("SLA performance API error:", error);
      setSlaError(error.message || "Unable to load SLA performance.");
    } finally {
      setSlaLoading(false);
    }
  };

  const fetchTicketAnalytics = async () => {
    try {
      setAnalyticsLoading(true);
      setAnalyticsError("");

      const responseData = await fetchApiData("/dashboard/ticket-analytics");

      setTicketAnalytics(
        Array.isArray(responseData) ? responseData : []
      );

    } catch (error) {
      console.error("Ticket analytics API error:", error);
      setAnalyticsError(error.message || "Unable to load ticket analytics.");
    } finally {
      setAnalyticsLoading(false);
    }
  };

  useEffect(() => {
    const token = localStorage.getItem("token");

    if (!token) {
      navigate("/login", { replace: true });
      return;
    }

    fetchUserTickets();

    if (isAdmin) {
      fetchDashboardSummary();
      fetchPriorityStatistics();
      fetchCategoryStatistics();
      fetchAgentWorkload();
      fetchSlaPerformance();
      fetchTicketAnalytics();
    } else {
      setAnalyticsLoading(false);
      setPriorityLoading(false);
      setCategoryLoading(false);
      setAgentLoading(false);
      setSlaLoading(false);
    }
  }, []);

  const statistics = [
    {
      title: "Total Tickets",
      value: dashboardData.totalTickets,
      description: "Total support requests",
      icon: Ticket,
      color: "blue"
    },
    {
      title: "Open Tickets",
      value: dashboardData.openTickets,
      description: "Waiting for support",
      icon: Clock3,
      color: "orange"
    },
    {
      title: "In Progress",
      value: dashboardData.inProgressTickets,
      description: "Currently being handled",
      icon: RefreshCw,
      color: "purple"
    },
    {
      title: "Resolved",
      value: dashboardData.resolvedTickets,
      description: "Successfully resolved",
      icon: CheckCircle2,
      color: "green"
    },
    {
      title: "Closed",
      value: dashboardData.closedTickets,
      description: "Tickets closed by Admin",
      icon: ShieldCheck,
      color: "teal"
    }
  ];

  const maxTicketCount = Math.max(
    1,
    ...ticketAnalytics.map(
      (item) => Number(item.ticketCount) || 0
    )
  );

  const formatDay = (dateValue) => {
    if (!dateValue) return "";

    const [year, month, day] = dateValue.split("-").map(Number);
    const date = new Date(year, month - 1, day);

    return date.toLocaleDateString("en-IN", {
      weekday: "short"
    });
  };

  const formatDate = (dateValue) => {
    if (!dateValue) return "Date unavailable";

    return new Date(dateValue).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric"
    });
  };

  // Priority values and their fixed colors.
  const priorityItems = [
    {
      label: "Critical",
      value: Number(priorityStatistics.criticalPriority) || 0,
      className: "critical",
      color: "#dc2626"
    },
    {
      label: "High",
      value: Number(priorityStatistics.highPriority) || 0,
      className: "high",
      color: "#f97316"
    },
    {
      label: "Medium",
      value: Number(priorityStatistics.mediumPriority) || 0,
      className: "medium",
      color: "#eab308"
    },
    {
      label: "Low",
      value: Number(priorityStatistics.lowPriority) || 0,
      className: "low",
      color: "#14b8a6"
    }
  ];

  const totalPriorityTickets = priorityItems.reduce(
    (total, item) => total + item.value,
    0
  );

  // Generate chart segments only for priorities with tickets.
  // This ensures zero-ticket priorities cannot create misleading segments.
  const priorityGradient = (() => {
    if (totalPriorityTickets === 0) {
      return "conic-gradient(#e8edf5 0deg 360deg)";
    }

    let currentPercentage = 0;

    const segments = priorityItems
      .filter((item) => item.value > 0)
      .map((item) => {
        const start = currentPercentage;

        currentPercentage +=
          (item.value / totalPriorityTickets) * 100;

        return `${item.color} ${start}% ${currentPercentage}%`;
      });

    return `conic-gradient(from 0deg, ${segments.join(", ")})`;
  })();

  const maxCategoryCount = Math.max(
    1,
    ...categoryStatistics.map(
      (item) => Number(item.ticketCount) || 0
    )
  );

  const getSlaPercentage = (value) => {
    const percentage = Number(value) || 0;
    return Math.min(100, Math.max(0, percentage));
  };

  const renderSlaMetric = (
    title,
    total,
    met,
    breached,
    pending,
    percentage
  ) => (
    <div className="sla-metric-card">
      <div className="sla-metric-heading">
        <div>
          <h4>{title}</h4>
          <p>{total} total SLAs</p>
        </div>

        <strong className="sla-percentage">
          {Number(percentage || 0).toFixed(2)}%
        </strong>
      </div>

      <div className="sla-progress-track">
        <div
          className="sla-progress-fill"
          style={{
            width: `${getSlaPercentage(percentage)}%`
          }}
        />
      </div>

      <div className="sla-status-list">
        <span className="sla-status met">
          Met <strong>{met}</strong>
        </span>

        <span className="sla-status breached">
          Breached <strong>{breached}</strong>
        </span>

        <span className="sla-status pending">
          Pending <strong>{pending}</strong>
        </span>
      </div>
    </div>
  );

  return (
    <div className="dashboard-page">

      {/* DASHBOARD HEADING */}
      <div className="dashboard-heading">
        <div>
          <h1>Welcome back, {displayName} 👋</h1>

          <p>
            {isAdmin
              ? "Here is what's happening across your IT support today."
              : isAgent
                ? "Here is an overview of your assigned support work."
                : "Here is what's happening with your IT support today."}
          </p>
        </div>

        {isRequester && (
          <button
            className="create-ticket-button"
            type="button"
            onClick={() => navigate("/create-ticket")}
          >
            <Plus size={18} />
            Create Ticket
          </button>
        )}
      </div>

      {/* API ERROR */}
      {apiError && (
        <div className="dashboard-api-error" role="alert">
          <p>{apiError}</p>

          <button
            type="button"
            onClick={() => {
              fetchUserTickets();

              if (isAdmin) {
                fetchDashboardSummary();
              }
            }}
            disabled={isLoading}
          >
            Retry
          </button>
        </div>
      )}

      {/* TICKET STATISTICS */}
      <div className="statistics-grid">
        {statistics.map((item) => {
          const Icon = item.icon;

          return (
            <div className="stat-card" key={item.title}>
              <div className="stat-card-top">
                <div className={`stat-icon ${item.color}`}>
                  <Icon size={21} />
                </div>
              </div>

              <h2>{isLoading ? "..." : item.value}</h2>
              <h3>{item.title}</h3>
              <p>{item.description}</p>
            </div>
          );
        })}
      </div>

      {/* ADMIN DASHBOARD ANALYTICS */}
      {isAdmin && (
        <>
          <div className="dashboard-section-heading">
            <h2>Ticket Analytics</h2>
            <p>Overview of ticket activity and distribution</p>
          </div>

          <div className="dashboard-content-grid">

            {/* DAILY TICKET ANALYTICS */}
            <div className="dashboard-panel">
              <div className="panel-heading">
                <div>
                  <h3>Ticket Overview</h3>
                  <p>Daily ticket creation activity</p>
                </div>

                <span className="panel-period">Last 7 days</span>
              </div>

              {analyticsLoading ? (
                <div className="chart-placeholder">
                  <p>Loading ticket analytics...</p>
                </div>
              ) : analyticsError ? (
                <div className="chart-placeholder">
                  <p>{analyticsError}</p>

                  <button
                    className="analytics-retry-button"
                    onClick={fetchTicketAnalytics}
                    type="button"
                  >
                    Retry
                  </button>
                </div>
              ) : (
                <div className="ticket-chart">
                  <div className="chart-y-axis">
                    {[
                      maxTicketCount,
                      Math.ceil(maxTicketCount / 2),
                      0
                    ].map((value, index) => (
                      <span key={index}>{value}</span>
                    ))}
                  </div>

                  <div className="chart-bars">
                    {ticketAnalytics.map((item) => {
                      const count = Number(item.ticketCount) || 0;
                      const barHeight =
                        (count / maxTicketCount) * 100;

                      return (
                        <div
                          className="chart-bar-column"
                          key={item.date}
                        >
                          <span className="chart-bar-value">
                            {count}
                          </span>

                          <div className="chart-bar-track">
                            <div
                              className="chart-bar-fill"
                              style={{ height: `${barHeight}%` }}
                            />
                          </div>

                          <span className="chart-bar-label">
                            {formatDay(item.date)}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* PRIORITY DISTRIBUTION */}
            <div className="dashboard-panel">
              <div className="panel-heading">
                <div>
                  <h3>Priority Distribution</h3>
                  <p>All tickets grouped by priority</p>
                </div>

                <Activity size={19} />
              </div>

              {priorityLoading ? (
                <div className="dashboard-loading">
                  Loading priority statistics...
                </div>
              ) : priorityError ? (
                <div className="dashboard-inline-error">
                  <p>{priorityError}</p>
                  <button
                    type="button"
                    onClick={fetchPriorityStatistics}
                  >
                    Retry
                  </button>
                </div>
              ) : (
                <div className="priority-dashboard">

                  <div
                    className={`priority-donut-chart ${
                      totalPriorityTickets === 0 ? "empty" : ""
                    }`}
                    style={{
                      background: priorityGradient
                    }}
                    role="img"
                    aria-label={`Priority distribution: ${priorityItems
                      .map((item) => `${item.label}: ${item.value}`)
                      .join(", ")}. Total tickets: ${totalPriorityTickets}`}
                  >
                    <div className="priority-donut-center">
                      <strong>
                        {totalPriorityTickets.toLocaleString("en-IN")}
                      </strong>
                      <span>Total Tickets</span>
                    </div>
                  </div>

                  <div className="priority-list">
                    {priorityItems.map((item) => {
                      const percentage =
                        totalPriorityTickets > 0
                          ? (
                              (item.value / totalPriorityTickets) *
                              100
                            ).toFixed(1)
                          : "0.0";

                      return (
                        <div
                          className="priority-dashboard-row"
                          key={item.label}
                        >
                          <p>
                            <span
                              className="priority-dot"
                              style={{
                                backgroundColor: item.color
                              }}
                            />
                            {item.label}
                          </p>

                          <div className="priority-value-group">
                            <strong>{item.value}</strong>
                            <span>{percentage}%</span>
                          </div>
                        </div>
                      );
                    })}

                    <div className="priority-total-label">
                      <span>All priorities</span>
                      <strong>{totalPriorityTickets}</strong>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* CATEGORY STATISTICS */}
          <div className="dashboard-panel dashboard-extra-panel">
            <div className="panel-heading">
              <div>
                <h3>Category-wise Tickets</h3>
                <p>Ticket distribution across support categories</p>
              </div>

              <Layers size={20} />
            </div>

            {categoryLoading ? (
              <div className="dashboard-loading">
                Loading category statistics...
              </div>
            ) : categoryError ? (
              <div className="dashboard-inline-error">
                <p>{categoryError}</p>
                <button
                  type="button"
                  onClick={fetchCategoryStatistics}
                >
                  Retry
                </button>
              </div>
            ) : categoryStatistics.length === 0 ? (
              <div className="dashboard-loading">
                No category statistics available.
              </div>
            ) : (
              <div className="category-statistics-list">
                {categoryStatistics.map((item) => {
                  const count = Number(item.ticketCount) || 0;
                  const percentage =
                    (count / maxCategoryCount) * 100;

                  return (
                    <div
                      className="category-stat-row"
                      key={item.categoryName}
                    >
                      <div className="category-stat-heading">
                        <span>{item.categoryName}</span>
                        <strong>{count}</strong>
                      </div>

                      <div className="category-progress-track">
                        <div
                          className="category-progress-fill"
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* AGENT WORKLOAD */}
          <div className="dashboard-panel dashboard-extra-panel">
            <div className="panel-heading">
              <div>
                <h3>Agent Workload</h3>
                <p>Assigned tickets and status-wise workload</p>
              </div>

              <Users size={20} />
            </div>

            {agentLoading ? (
              <div className="dashboard-loading">
                Loading agent workload...
              </div>
            ) : agentError ? (
              <div className="dashboard-inline-error">
                <p>{agentError}</p>
                <button
                  type="button"
                  onClick={fetchAgentWorkload}
                >
                  Retry
                </button>
              </div>
            ) : agentWorkload.length === 0 ? (
              <div className="dashboard-loading">
                No agent workload data available.
              </div>
            ) : (
              <div className="agent-workload-table-wrapper">
                <table className="agent-workload-table">
                  <thead>
                    <tr>
                      <th>Agent</th>
                      <th>Total Assigned</th>
                      <th>Open</th>
                      <th>In Progress</th>
                      <th>Resolved</th>
                      <th>Closed</th>
                    </tr>
                  </thead>

                  <tbody>
                    {agentWorkload.map((agent) => (
                      <tr key={agent.agentId}>
                        <td className="agent-name-cell">
                          {agent.agentName}
                        </td>
                        <td>
                          <strong>{agent.totalAssignedTickets}</strong>
                        </td>
                        <td>{agent.openTickets}</td>
                        <td>{agent.inProgressTickets}</td>
                        <td>{agent.resolvedTickets}</td>
                        <td>{agent.closedTickets}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* SLA PERFORMANCE */}
          <div className="dashboard-panel dashboard-extra-panel">
            <div className="panel-heading">
              <div>
                <h3>SLA Performance</h3>
                <p>Response and resolution SLA compliance</p>
              </div>

              <ShieldCheck size={20} />
            </div>

            {slaLoading ? (
              <div className="dashboard-loading">
                Loading SLA performance...
              </div>
            ) : slaError ? (
              <div className="dashboard-inline-error">
                <p>{slaError}</p>
                <button
                  type="button"
                  onClick={fetchSlaPerformance}
                >
                  Retry
                </button>
              </div>
            ) : (
              <div className="sla-performance-grid">
                {renderSlaMetric(
                  "Response SLA",
                  slaPerformance.totalResponseSlas,
                  slaPerformance.responseMet,
                  slaPerformance.responseBreached,
                  slaPerformance.responsePending,
                  slaPerformance.responseCompliancePercentage
                )}

                {renderSlaMetric(
                  "Resolution SLA",
                  slaPerformance.totalResolutionSlas,
                  slaPerformance.resolutionMet,
                  slaPerformance.resolutionBreached,
                  slaPerformance.resolutionPending,
                  slaPerformance.resolutionCompliancePercentage
                )}
              </div>
            )}
          </div>
        </>
      )}

      {/* NON-ADMIN ACTIVITY PLACEHOLDER */}
      {!isAdmin && (
        <div className="dashboard-content-grid">
          <div className="dashboard-panel">
            <div className="panel-heading">
              <div>
                <h3>Ticket Activity</h3>
                <p>Your support activity overview</p>
              </div>
              <CalendarDays size={19} />
            </div>

            <div className="chart-placeholder">
              <div className="chart-placeholder-icon">
                <Ticket size={30} />
              </div>

              <h3>
                {isRequester
                  ? "Your Ticket Activity"
                  : "Your Assigned Work"}
              </h3>

              <p>
                {isRequester
                  ? "Your statistics show the tickets you have created."
                  : "Your statistics show the tickets assigned to you."}
              </p>
            </div>
          </div>

          <div className="dashboard-panel">
            <div className="panel-heading">
              <div>
                <h3>Ticket Summary</h3>
                <p>Your current ticket status distribution</p>
              </div>
              <Activity size={19} />
            </div>

            <div className="non-admin-status-list">
              <div>
                <span>Open</span>
                <strong>{isLoading ? "..." : dashboardData.openTickets}</strong>
              </div>
              <div>
                <span>In Progress</span>
                <strong>
                  {isLoading ? "..." : dashboardData.inProgressTickets}
                </strong>
              </div>
              <div>
                <span>Resolved</span>
                <strong>
                  {isLoading ? "..." : dashboardData.resolvedTickets}
                </strong>
              </div>
              <div>
                <span>Closed</span>
                <strong>
                  {isLoading ? "..." : dashboardData.closedTickets}
                </strong>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* RECENT TICKETS */}
      <div className="dashboard-panel recent-tickets-panel">
        <div className="panel-heading">
          <div>
            <h3>Recent Tickets</h3>
            <p>Latest support requests</p>
          </div>

          <button
            className="view-all-button"
            type="button"
            onClick={() =>
              navigate(isRequester ? "/my-tickets" : "/tickets")
            }
          >
            View all tickets
            <ArrowUpRight size={15} />
          </button>
        </div>

        {isLoading ? (
          <div className="empty-tickets">
            <p>Loading tickets...</p>
          </div>
        ) : recentTickets.length === 0 ? (
          <div className="empty-tickets">
            <Ticket size={28} />
            <p>You don't have any tickets yet.</p>
          </div>
        ) : (
          <div className="recent-ticket-list">
            {recentTickets.map((ticket) => (
              <div
                key={ticket.ticketId}
                className="recent-ticket-item"
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: "16px",
                  padding: "14px 4px",
                  borderBottom: "1px solid #e8edf3"
                }}
              >
                <div>
                  <strong>{ticket.ticketNumber}</strong>

                  <p style={{ margin: "5px 0" }}>
                    {ticket.title}
                  </p>

                  <small>
                    {formatDate(ticket.createdAt)}
                  </small>
                </div>

                <div style={{ textAlign: "right" }}>
                  <strong>{ticket.priority}</strong>

                  <p style={{ margin: "5px 0" }}>
                    {String(ticket.status || "").replaceAll("_", " ")}
                  </p>

                  <button
                    type="button"
                    className="recent-ticket-view-button"
                    onClick={() => navigate(`/tickets/${ticket.ticketId}`)}
                  >
                    View details
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
}

export default Dashboard;
