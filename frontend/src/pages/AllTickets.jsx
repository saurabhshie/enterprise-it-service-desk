
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  Ticket,
  Search,
  RefreshCw,
  Eye,
  AlertCircle
} from "lucide-react";

import "./AllTickets.css";

function AllTickets() {
  const navigate = useNavigate();

  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [priorityFilter, setPriorityFilter] = useState("ALL");

  const fetchTickets = async () => {
    try {
      setLoading(true);
      setError("");

      const token = localStorage.getItem("token");

      const response = await fetch("http://localhost:8080/api/tickets", {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      if (!response.ok) {
        throw new Error("Unable to fetch tickets.");
      }

      const data = await response.json();
      setTickets(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTickets();
  }, []);

  const filteredTickets = tickets.filter((ticket) => {
    const search = searchTerm.toLowerCase();

    const matchesSearch =
      (ticket.ticketNumber || "").toLowerCase().includes(search) ||
      (ticket.title || "").toLowerCase().includes(search) ||
      (ticket.createdByName || "").toLowerCase().includes(search);

    const matchesStatus =
      statusFilter === "ALL" || ticket.status === statusFilter;

    const matchesPriority =
      priorityFilter === "ALL" || ticket.priority === priorityFilter;

    return matchesSearch && matchesStatus && matchesPriority;
  });

  const getPriorityClass = (priority) => {
    return `priority-${(priority || "").toLowerCase()}`;
  };

  const getStatusClass = (status) => {
    return `status-${(status || "").toLowerCase().replace("_", "-")}`;
  };

  return (
    <div className="all-tickets-page">

      <div className="all-tickets-header">
        <div>
          <h1>All Tickets</h1>
          <p>Manage and monitor all enterprise support tickets.</p>
        </div>

        <button
          className="all-tickets-refresh"
          onClick={fetchTickets}
          disabled={loading}
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      <div className="all-tickets-summary">
        <div className="all-tickets-summary-card">
          <Ticket size={22} />
          <div>
            <h3>{tickets.length}</h3>
            <p>Total Tickets</p>
          </div>
        </div>

        <div className="all-tickets-summary-card">
          <Ticket size={22} />
          <div>
            <h3>{tickets.filter(t => t.status === "OPEN").length}</h3>
            <p>Open Tickets</p>
          </div>
        </div>

        <div className="all-tickets-summary-card">
          <Ticket size={22} />
          <div>
            <h3>{tickets.filter(t => t.status === "IN_PROGRESS").length}</h3>
            <p>In Progress</p>
          </div>
        </div>

        <div className="all-tickets-summary-card">
          <Ticket size={22} />
          <div>
            <h3>{tickets.filter(t => t.status === "RESOLVED").length}</h3>
            <p>Resolved Tickets</p>
          </div>
        </div>
      </div>

      <div className="all-tickets-card">

        <div className="all-tickets-toolbar">
          <div className="all-tickets-search">
            <Search size={17} />
            <input
              type="text"
              placeholder="Search ticket number, title or requester..."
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
          <div className="all-tickets-message">
            <RefreshCw className="spin" size={22} />
            <p>Loading tickets...</p>
          </div>
        ) : error ? (
          <div className="all-tickets-message error">
            <AlertCircle size={22} />
            <p>{error}</p>
            <button onClick={fetchTickets}>Try Again</button>
          </div>
        ) : filteredTickets.length === 0 ? (
          <div className="all-tickets-message">
            <Ticket size={30} />
            <p>No tickets found.</p>
          </div>
        ) : (
          <div className="all-tickets-table-wrapper">
            <table className="all-tickets-table">
              <thead>
                <tr>
                  <th>Ticket Number</th>
                  <th>Title</th>
                  <th>Requester</th>
                  <th>Priority</th>
                  <th>Status</th>
                  <th>Assigned Agent</th>
                  <th>Created Date</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {filteredTickets.map((ticket) => (
                  <tr key={ticket.ticketId}>
                    <td className="all-ticket-number">
                      {ticket.ticketNumber}
                    </td>

                    <td>{ticket.title}</td>

                    <td>{ticket.createdByName || "N/A"}</td>

                    <td>
                      <span className={`all-ticket-badge ${getPriorityClass(ticket.priority)}`}>
                        {ticket.priority}
                      </span>
                    </td>

                    <td>
                      <span className={`all-ticket-badge ${getStatusClass(ticket.status)}`}>
                        {(ticket.status || "").replace("_", " ")}
                      </span>
                    </td>

                    <td>{ticket.assignedToName || "Unassigned"}</td>

                    <td>
                      {ticket.createdAt
                        ? new Date(ticket.createdAt).toLocaleDateString("en-IN")
                        : "N/A"}
                    </td>

                    <td>
                      <button
                        className="all-ticket-view-btn"
                        onClick={() => navigate(`/tickets/${ticket.ticketId}`)}
                      >
                        <Eye size={15} />
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {!loading && !error && (
          <div className="all-tickets-footer">
            Showing {filteredTickets.length} of {tickets.length} tickets
          </div>
        )}

      </div>
    </div>
  );
}

export default AllTickets;
