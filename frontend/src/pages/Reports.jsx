
import { useEffect, useState } from "react";
import "./Reports.css";

const API = "http://localhost:8080/api/dashboard";

function Reports() {
  const [priority, setPriority] = useState(null);
  const [categories, setCategories] = useState([]);
  const [agents, setAgents] = useState([]);
  const [sla, setSla] = useState(null);
  const [analytics, setAnalytics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const getHeaders = () => {
    const token = localStorage.getItem("token");
    const tokenType = localStorage.getItem("tokenType") || "Bearer";

    return {
      Authorization: `${tokenType} ${token}`,
      "Content-Type": "application/json",
    };
  };

  const fetchReports = async () => {
    try {
      setLoading(true);
      setError("");

      const endpoints = [
        `${API}/priority`,
        `${API}/category`,
        `${API}/agent-workload`,
        `${API}/sla-performance`,
        `${API}/ticket-analytics`,
      ];

      const responses = await Promise.all(
        endpoints.map((url) =>
          fetch(url, {
            method: "GET",
            headers: getHeaders(),
          })
        )
      );

      const failedResponse = responses.find((response) => !response.ok);

      if (failedResponse) {
        if (failedResponse.status === 403) {
          throw new Error("You do not have permission to view reports.");
        }

        throw new Error(
          `Unable to load reports. Server error: ${failedResponse.status}`
        );
      }

      const [
        priorityData,
        categoryData,
        agentData,
        slaData,
        analyticsData,
      ] = await Promise.all(responses.map((response) => response.json()));

      setPriority(priorityData);
      setCategories(Array.isArray(categoryData) ? categoryData : []);
      setAgents(Array.isArray(agentData) ? agentData : []);
      setSla(slaData);
      setAnalytics(Array.isArray(analyticsData) ? analyticsData : []);
    } catch (err) {
      setError(err.message || "Unable to load report data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  const totalTickets = priority
    ? Number(priority.lowPriority || 0) +
      Number(priority.mediumPriority || 0) +
      Number(priority.highPriority || 0) +
      Number(priority.criticalPriority || 0)
    : 0;

  const priorityItems = priority
    ? [
        { label: "Critical", value: Number(priority.criticalPriority || 0) },
        { label: "High", value: Number(priority.highPriority || 0) },
        { label: "Medium", value: Number(priority.mediumPriority || 0) },
        { label: "Low", value: Number(priority.lowPriority || 0) },
      ]
    : [];

  const maxPriority = Math.max(
    1,
    ...priorityItems.map((item) => item.value)
  );

  const maxCategory = Math.max(
    1,
    ...categories.map((item) => Number(item.ticketCount || 0))
  );

  const formatPercentage = (value) =>
    `${Number(value || 0).toFixed(2)}%`;

  if (loading) {
    return (
      <div className="reports-page">
        <div className="reports-loading">
          <div className="reports-spinner"></div>
          <p>Loading reports...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="reports-page">
        <div className="reports-header">
          <div>
            <span className="reports-eyebrow">MANAGEMENT</span>
            <h1>Reports & Analytics</h1>
            <p>Monitor ticket performance and support operations.</p>
          </div>
        </div>

        <div className="reports-error">
          <h3>Unable to load reports</h3>
          <p>{error}</p>
          <button onClick={fetchReports}>Try Again</button>
        </div>
      </div>
    );
  }

  return (
    <div className="reports-page">
      <div className="reports-header">
        <div>
          <span className="reports-eyebrow">MANAGEMENT</span>
          <h1>Reports & Analytics</h1>
          <p>Monitor ticket performance and support operations.</p>
        </div>

        <button
          className="reports-refresh-btn"
          onClick={fetchReports}
        >
          <span>↻</span> Refresh Reports
        </button>
      </div>

      <div className="reports-overview-grid">
        <div className="report-overview-card">
          <div className="report-card-icon blue">▤</div>
          <div>
            <p>Total Tickets</p>
            <h2>{totalTickets}</h2>
            <span>By priority statistics</span>
          </div>
        </div>

        <div className="report-overview-card">
          <div className="report-card-icon purple">⚑</div>
          <div>
            <p>High Priority</p>
            <h2>{priority?.highPriority || 0}</h2>
            <span>High priority tickets</span>
          </div>
        </div>

        <div className="report-overview-card">
          <div className="report-card-icon teal">👥</div>
          <div>
            <p>Support Agents</p>
            <h2>{agents.length}</h2>
            <span>Registered agents in workload report</span>
          </div>
        </div>

        <div className="report-overview-card">
          <div className="report-card-icon orange">◷</div>
          <div>
            <p>Response SLA</p>
            <h2>
              {formatPercentage(sla?.responseCompliancePercentage)}
            </h2>
            <span>Response compliance</span>
          </div>
        </div>
      </div>

      <div className="reports-grid">
        <section className="report-panel">
          <div className="report-panel-header">
            <div>
              <h2>Priority Distribution</h2>
              <p>Tickets grouped by priority</p>
            </div>
          </div>

          <div className="report-bars">
            {priorityItems.map((item) => (
              <div className="report-bar-item" key={item.label}>
                <div className="report-bar-label">
                  <span>{item.label}</span>
                  <strong>{item.value}</strong>
                </div>

                <div className="report-bar-track">
                  <div
                    className={`report-bar-fill priority-${item.label.toLowerCase()}`}
                    style={{
                      width: `${(item.value / maxPriority) * 100}%`,
                    }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="report-panel">
          <div className="report-panel-header">
            <div>
              <h2>Category Distribution</h2>
              <p>Tickets grouped by category</p>
            </div>
          </div>

          <div className="report-bars">
            {categories.map((item) => (
              <div className="report-bar-item" key={item.categoryName}>
                <div className="report-bar-label">
                  <span>{item.categoryName}</span>
                  <strong>{item.ticketCount}</strong>
                </div>

                <div className="report-bar-track">
                  <div
                    className="report-bar-fill category-fill"
                    style={{
                      width: `${
                        (Number(item.ticketCount || 0) / maxCategory) * 100
                      }%`,
                    }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      <section className="report-panel reports-sla-panel">
        <div className="report-panel-header">
          <div>
            <h2>SLA Performance</h2>
            <p>Response and resolution SLA monitoring</p>
          </div>
        </div>

        <div className="sla-report-grid">
          <div className="sla-report-card">
            <h3>Response SLA</h3>
            <div className="sla-report-percentage">
              {formatPercentage(sla?.responseCompliancePercentage)}
            </div>

            <div className="sla-report-stats">
              <span>MET <strong>{sla?.responseMet || 0}</strong></span>
              <span>BREACHED <strong>{sla?.responseBreached || 0}</strong></span>
              <span>PENDING <strong>{sla?.responsePending || 0}</strong></span>
            </div>

            <p>Total: {sla?.totalResponseSlas || 0}</p>
          </div>

          <div className="sla-report-card">
            <h3>Resolution SLA</h3>
            <div className="sla-report-percentage">
              {formatPercentage(sla?.resolutionCompliancePercentage)}
            </div>

            <div className="sla-report-stats">
              <span>MET <strong>{sla?.resolutionMet || 0}</strong></span>
              <span>BREACHED <strong>{sla?.resolutionBreached || 0}</strong></span>
              <span>PENDING <strong>{sla?.resolutionPending || 0}</strong></span>
            </div>

            <p>Total: {sla?.totalResolutionSlas || 0}</p>
          </div>
        </div>
      </section>

      <section className="report-panel reports-agent-panel">
        <div className="report-panel-header">
          <div>
            <h2>Agent Workload</h2>
            <p>Assigned ticket distribution by agent</p>
          </div>
        </div>

        {agents.length === 0 ? (
          <p className="reports-empty">No agent workload data available.</p>
        ) : (
          <div className="reports-table-wrapper">
            <table className="reports-table">
              <thead>
                <tr>
                  <th>AGENT NAME</th>
                  <th>TOTAL ASSIGNED</th>
                  <th>OPEN</th>
                  <th>IN PROGRESS</th>
                  <th>RESOLVED</th>
                  <th>CLOSED</th>
                </tr>
              </thead>

              <tbody>
                {agents.map((agent) => (
                  <tr key={agent.agentId}>
                    <td><strong>{agent.agentName}</strong></td>
                    <td>{agent.totalAssignedTickets}</td>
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
      </section>

      <section className="report-panel reports-analytics-panel">
        <div className="report-panel-header">
          <div>
            <h2>Ticket Analytics</h2>
            <p>Ticket creation trend over the last 7 days</p>
          </div>
        </div>

        {analytics.length === 0 ? (
          <p className="reports-empty">No ticket analytics available.</p>
        ) : (
          <div className="analytics-chart">
            {analytics.map((item) => {
              const maxCount = Math.max(
                1,
                ...analytics.map((entry) => Number(entry.ticketCount || 0))
              );

              const count = Number(item.ticketCount || 0);

              return (
                <div className="analytics-day" key={item.date}>
                  <strong>{count}</strong>
                  <div className="analytics-column-track">
                    <div
                      className="analytics-column"
                      style={{
                        height: `${(count / maxCount) * 100}%`,
                        minHeight: count > 0 ? "5px" : "0",
                      }}
                    ></div>
                  </div>
                  <span>{item.date}</span>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

export default Reports;
