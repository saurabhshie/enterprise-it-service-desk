
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  Ticket,
  Search,
  RefreshCw,
  Plus,
  CalendarDays,
  AlertCircle
} from "lucide-react";

import "./MyTickets.css";

function MyTickets() {
  const navigate = useNavigate();

  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [priorityFilter, setPriorityFilter] = useState("ALL");

  // Only REQUESTER can create tickets.
  const userRole = (
    localStorage.getItem("userRole") || ""
  ).toUpperCase();

  const canCreateTicket = userRole === "REQUESTER";

  const fetchTickets = async () => {
    setLoading(true);
    setError("");

    try {
      const token = localStorage.getItem("token");
      const tokenType = localStorage.getItem("tokenType") || "Bearer";

      if (!token) {
        navigate("/login");
        return;
      }

      const response = await fetch("http://localhost:8080/api/tickets", {
        method: "GET",
        headers: {
          Authorization: `${tokenType} ${token}`,
          "Content-Type": "application/json"
        }
      });

      if (response.status === 401) {
        localStorage.clear();
        navigate("/login");
        return;
      }

      if (!response.ok) {
        throw new Error("Unable to load your tickets.");
      }

      const data = await response.json();

      setTickets(Array.isArray(data) ? data : data.content || []);
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTickets();
  }, []);

  const filteredTickets = useMemo(() => {
    return tickets.filter((ticket) => {
      const search = searchTerm.toLowerCase();

      const matchesSearch =
        (ticket.ticketNumber || "").toLowerCase().includes(search) ||
        (ticket.title || "").toLowerCase().includes(search);

      const matchesStatus =
        statusFilter === "ALL" || ticket.status === statusFilter;

      const matchesPriority =
        priorityFilter === "ALL" || ticket.priority === priorityFilter;

      return matchesSearch && matchesStatus && matchesPriority;
    });
  }, [tickets, searchTerm, statusFilter, priorityFilter]);

  const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric"
    });
  };

  const getStatusClass = (status) => {
    return (status || "unknown").toLowerCase().replaceAll("_", "-");
  };

  const getPriorityClass = (priority) => {
    return (priority || "unknown").toLowerCase();
  };

  return (
    <div className="my-tickets-page">

      <div className="my-tickets-header">
        <div>
          <h1>My Tickets</h1>
          <p>Track and manage your support requests.</p>
        </div>

        <div className="my-tickets-header-actions">
          <button
            className="refresh-tickets-btn"
            onClick={fetchTickets}
            disabled={loading}
          >
            <RefreshCw size={17} />
            Refresh
          </button>

          {canCreateTicket && (
            <button
              className="create-ticket-btn"
              onClick={() => navigate("/create-ticket")}
            >
              <Plus size={18} />
              Create Ticket
            </button>
          )}
        </div>
      </div>

      <div className="ticket-summary-card">
        <div className="ticket-summary-icon">
          <Ticket size={25} />
        </div>

        <div>
          <span>Total Tickets</span>
          <h2>{tickets.length}</h2>
        </div>
      </div>

      <div className="my-tickets-filters">

        <div className="ticket-search-box">
          <Search size={18} />

          <input
            type="text"
            placeholder="Search ticket number or title..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="ALL">All Statuses</option>
          <option value="OPEN">Open</option>
          <option value="IN_PROGRESS">In Progress</option>
          <option value="RESOLVED">Resolved</option>
          <option value="CLOSED">Closed</option>
        </select>

        <select
          value={priorityFilter}
          onChange={(e) => setPriorityFilter(e.target.value)}
        >
          <option value="ALL">All Priorities</option>
          <option value="LOW">Low</option>
          <option value="MEDIUM">Medium</option>
          <option value="HIGH">High</option>
          <option value="CRITICAL">Critical</option>
        </select>

      </div>

      {loading ? (
        <div className="tickets-message">
          <RefreshCw className="loading-icon" size={24} />
          <p>Loading your tickets...</p>
        </div>
      ) : error ? (
        <div className="tickets-message error-message">
          <AlertCircle size={24} />
          <p>{error}</p>
          <button onClick={fetchTickets}>Try Again</button>
        </div>
      ) : filteredTickets.length === 0 ? (
        <div className="tickets-empty-state">
          <Ticket size={42} />
          <h3>No tickets found</h3>
          <p>
            {tickets.length === 0
              ? "You have not created any support tickets yet."
              : "Try changing your search or filters."}
          </p>

          {tickets.length === 0 && canCreateTicket && (
            <button onClick={() => navigate("/create-ticket")}>
              <Plus size={17} />
              Create Your First Ticket
            </button>
          )}
        </div>
      ) : (
        <div className="tickets-table-container">
          <table className="my-tickets-table">
            <thead>
              <tr>
                <th>Ticket Number</th>
                <th>Title</th>
                <th>Category</th>
                <th>Priority</th>
                <th>Status</th>
                <th>Created Date</th>
              </tr>
            </thead>

            <tbody>
              {filteredTickets.map((ticket) => (
                <tr key={ticket.ticketId}>
                  <td className="ticket-number-cell">
                    <button
                      type="button"
                      className="ticket-number-link"
                      onClick={() => navigate(`/tickets/${ticket.ticketId}`)}
                    >
                      {ticket.ticketNumber}
                    </button>
                  </td>

                  <td className="ticket-title-cell">
                    {ticket.title}
                  </td>

                  <td>{ticket.categoryName || "—"}</td>

                  <td>
                    <span className={`priority-badge ${getPriorityClass(ticket.priority)}`}>
                      {ticket.priority || "—"}
                    </span>
                  </td>

                  <td>
                    <span className={`status-badge ${getStatusClass(ticket.status)}`}>
                      {(ticket.status || "—").replaceAll("_", " ")}
                    </span>
                  </td>

                  <td>
                    <span className="ticket-date">
                      <CalendarDays size={14} />
                      {formatDate(ticket.createdAt)}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="tickets-table-footer">
            Showing {filteredTickets.length} of {tickets.length} tickets
          </div>
        </div>
      )}

    </div>
  );
}

export default MyTickets;
