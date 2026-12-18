
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import {
  ArrowLeft,
  Ticket,
  CalendarDays,
  User,
  Clock,
  RefreshCw,
  AlertCircle,
  ShieldCheck,
  MessageSquare,
  Send,
  UserCircle,
  CheckCircle,
  UserCheck,
  History,
  ArrowRight,
  Activity
} from "lucide-react";

import "./TicketDetails.css";
import TicketAttachments from "./TicketAttachments";

function TicketDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [ticket, setTicket] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [comments, setComments] = useState([]);
  const [commentsLoading, setCommentsLoading] = useState(false);
  const [commentsError, setCommentsError] = useState("");
  const [commentText, setCommentText] = useState("");
  const [submittingComment, setSubmittingComment] = useState(false);

  // Ticket Status Management
  const [selectedStatus, setSelectedStatus] = useState("OPEN");
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");
  const [statusError, setStatusError] = useState("");

  // Ticket Assignment
  const [agents, setAgents] = useState([]);
  const [agentsLoading, setAgentsLoading] = useState(false);
  const [selectedAgentId, setSelectedAgentId] = useState("");
  const [assigningAgent, setAssigningAgent] = useState(false);
  const [assignmentMessage, setAssignmentMessage] = useState("");
  const [assignmentError, setAssignmentError] = useState("");

  // Audit Trail
  const [historyRecords, setHistoryRecords] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyError, setHistoryError] = useState("");

  const userRole = (
    localStorage.getItem("userRole") || ""
  ).replace(/^ROLE_/, "").toUpperCase();

  const isAdmin = userRole === "ADMIN";
  const isAgent = userRole === "AGENT";

  const canUpdateStatus = isAdmin || isAgent;

  const availableStatuses = isAdmin
    ? ["OPEN", "IN_PROGRESS", "RESOLVED", "CLOSED"]
    : ["OPEN", "IN_PROGRESS", "RESOLVED"];

  const getAuthHeaders = () => {
    const token = localStorage.getItem("token");
    const tokenType = localStorage.getItem("tokenType") || "Bearer";

    return {
      Authorization: `${tokenType} ${token}`,
      "Content-Type": "application/json"
    };
  };

  // Fetch Ticket Details
  const fetchTicket = async () => {
    setLoading(true);
    setError("");

    try {
      const token = localStorage.getItem("token");

      if (!token) {
        navigate("/login");
        return;
      }

      const response = await fetch(
        `http://localhost:8080/api/tickets/${id}`,
        {
          method: "GET",
          headers: getAuthHeaders()
        }
      );

      if (response.status === 401) {
        localStorage.clear();
        navigate("/login");
        return;
      }

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to load ticket details."
        );
      }

      setTicket(data);
      setSelectedStatus(data.status || "OPEN");
      setSelectedAgentId(
        data.assignedToId ? String(data.assignedToId) : ""
      );

    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  // Fetch Comments
  const fetchComments = async () => {
    setCommentsLoading(true);
    setCommentsError("");

    try {
      const token = localStorage.getItem("token");

      if (!token) {
        navigate("/login");
        return;
      }

      const response = await fetch(
        `http://localhost:8080/api/comments/ticket/${id}`,
        {
          method: "GET",
          headers: getAuthHeaders()
        }
      );

      if (response.status === 401) {
        localStorage.clear();
        navigate("/login");
        return;
      }

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to load comments."
        );
      }

      setComments(Array.isArray(data) ? data : []);

    } catch (err) {
      setCommentsError(
        err.message || "Unable to load comments."
      );
    } finally {
      setCommentsLoading(false);
    }
  };

  // Fetch Agents - ADMIN only
  const fetchAgents = async () => {
    setAgentsLoading(true);
    setAssignmentError("");

    try {
      const token = localStorage.getItem("token");

      if (!token) {
        navigate("/login");
        return;
      }

      const response = await fetch(
        "http://localhost:8080/api/users",
        {
          method: "GET",
          headers: getAuthHeaders()
        }
      );

      if (response.status === 401) {
        localStorage.clear();
        navigate("/login");
        return;
      }

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to load agents."
        );
      }

      const agentUsers = Array.isArray(data)
        ? data.filter((user) => {
            const role = (user.roleName || "")
              .replace(/^ROLE_/, "")
              .toUpperCase();

            return role === "AGENT";
          })
        : [];

      setAgents(agentUsers);

    } catch (err) {
      setAssignmentError(
        err.message || "Unable to load agents."
      );
    } finally {
      setAgentsLoading(false);
    }
  };

  // Fetch Audit History - ADMIN only
  const fetchHistory = async () => {
    if (!isAdmin) {
      return;
    }

    setHistoryLoading(true);
    setHistoryError("");

    try {
      const token = localStorage.getItem("token");

      if (!token) {
        localStorage.clear();
        navigate("/login");
        return;
      }

      const response = await fetch(
        `http://localhost:8080/api/ticket-history/ticket/${id}`,
        {
          method: "GET",
          headers: getAuthHeaders()
        }
      );

      if (response.status === 401) {
        localStorage.clear();
        navigate("/login");
        return;
      }

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to load audit history."
        );
      }

      setHistoryRecords(Array.isArray(data) ? data : []);

    } catch (err) {
      setHistoryError(
        err.message || "Unable to load audit history."
      );
    } finally {
      setHistoryLoading(false);
    }
  };

  useEffect(() => {
    fetchTicket();
    fetchComments();

    if (isAdmin) {
      fetchAgents();
      fetchHistory();
    }
  }, [id]);

  // Update Ticket Status
  const handleStatusUpdate = async () => {
    if (!selectedStatus) {
      setStatusError("Please select a status.");
      return;
    }

    if (isAgent && selectedStatus === "CLOSED") {
      setStatusError("Only Admin can close a ticket.");
      return;
    }

    if (selectedStatus === ticket.status) {
      setStatusError("Please select a different status.");
      return;
    }

    setUpdatingStatus(true);
    setStatusMessage("");
    setStatusError("");

    try {
      const token = localStorage.getItem("token");

      if (!token) {
        navigate("/login");
        return;
      }

      const response = await fetch(
        `http://localhost:8080/api/tickets/${id}/status?status=${encodeURIComponent(selectedStatus)}`,
        {
          method: "PUT",
          headers: getAuthHeaders()
        }
      );

      if (response.status === 401) {
        localStorage.clear();
        navigate("/login");
        return;
      }

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to update ticket status."
        );
      }

      setTicket(data);
      setSelectedStatus(data.status || selectedStatus);
      setStatusMessage("Ticket status updated successfully.");

      if (isAdmin) {
        await fetchHistory();
      }

    } catch (err) {
      setStatusError(
        err.message || "Unable to update ticket status."
      );

      setSelectedStatus(ticket.status);
    } finally {
      setUpdatingStatus(false);
    }
  };

  // Assign Ticket to Agent - ADMIN only
  const handleAssignAgent = async () => {
    if (!selectedAgentId) {
      setAssignmentError("Please select an agent.");
      return;
    }

    if (
      ticket.assignedToId &&
      Number(selectedAgentId) === Number(ticket.assignedToId)
    ) {
      setAssignmentError(
        "This ticket is already assigned to the selected agent."
      );
      return;
    }

    setAssigningAgent(true);
    setAssignmentMessage("");
    setAssignmentError("");

    try {
      const token = localStorage.getItem("token");

      if (!token) {
        navigate("/login");
        return;
      }

      const response = await fetch(
        `http://localhost:8080/api/tickets/${id}/assign/${selectedAgentId}`,
        {
          method: "POST",
          headers: getAuthHeaders()
        }
      );

      if (response.status === 401) {
        localStorage.clear();
        navigate("/login");
        return;
      }

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to assign ticket."
        );
      }

      setTicket(data);

      setSelectedAgentId(
        data.assignedToId
          ? String(data.assignedToId)
          : selectedAgentId
      );

      setAssignmentMessage(
        "Ticket assigned to agent successfully."
      );

      await fetchHistory();

    } catch (err) {
      setAssignmentError(
        err.message || "Unable to assign ticket."
      );
    } finally {
      setAssigningAgent(false);
    }
  };

  // Add Comment
  const handleAddComment = async (e) => {
    e.preventDefault();

    const trimmedComment = commentText.trim();

    if (!trimmedComment) {
      setCommentsError("Please enter a comment.");
      return;
    }

    setSubmittingComment(true);
    setCommentsError("");

    try {
      const response = await fetch(
        `http://localhost:8080/api/comments/ticket/${id}`,
        {
          method: "POST",
          headers: getAuthHeaders(),
          body: JSON.stringify({
            commentText: trimmedComment
          })
        }
      );

      if (response.status === 401) {
        localStorage.clear();
        navigate("/login");
        return;
      }

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to add comment."
        );
      }

      setCommentText("");
      await fetchComments();

    } catch (err) {
      setCommentsError(
        err.message || "Unable to add comment."
      );
    } finally {
      setSubmittingComment(false);
    }
  };

  const formatDate = (date) => {
    if (!date) return "Not available";

    return new Date(date).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
  };

  const getStatusClass = (status) =>
    (status || "unknown").toLowerCase().replaceAll("_", "-");

  const getPriorityClass = (priority) =>
    (priority || "unknown").toLowerCase();

  const DetailItem = ({ label, value }) => (
    <div className="ticket-detail-item">
      <span>{label}</span>
      <strong>{value || "Not available"}</strong>
    </div>
  );

  // Determine the type of audit activity
  const getHistoryType = (record) => {
    if (record.oldStatus || record.newStatus) {
      return "status";
    }

    if (record.oldPriority || record.newPriority) {
      return "priority";
    }

    if (record.oldAssignedToId || record.newAssignedToId) {
      return "assignment";
    }

    return "general";
  };

  const getHistoryDescription = (record) => {
    if (record.changeDescription) {
      return record.changeDescription;
    }

    const type = getHistoryType(record);

    if (type === "status") {
      return `Ticket status changed from ${
        record.oldStatus || "Not available"
      } to ${record.newStatus || "Not available"}`;
    }

    if (type === "priority") {
      return `Ticket priority changed from ${
        record.oldPriority || "Not available"
      } to ${record.newPriority || "Not available"}`;
    }

    if (type === "assignment") {
      return `Ticket assignment changed from ${
        record.oldAssignedToName || "Unassigned"
      } to ${record.newAssignedToName || "Unassigned"}`;
    }

    return "Ticket information was updated.";
  };

  if (loading) {
    return (
      <div className="ticket-details-message">
        <RefreshCw className="ticket-details-spinner" size={25} />
        <p>Loading ticket details...</p>
      </div>
    );
  }

  if (error || !ticket) {
    return (
      <div className="ticket-details-message ticket-details-error">
        <AlertCircle size={28} />
        <h3>Unable to display ticket</h3>
        <p>{error || "Ticket not found."}</p>
        <button onClick={() => navigate("/my-tickets")}>
          Back to My Tickets
        </button>
      </div>
    );
  }

  return (
    <div className="ticket-details-page">

      <button
        className="ticket-back-btn"
        onClick={() => navigate("/my-tickets")}
      >
        <ArrowLeft size={18} />
        Back to My Tickets
      </button>

      <div className="ticket-details-header">
        <div>
          <div className="ticket-details-number">
            <Ticket size={18} />
            {ticket.ticketNumber}
          </div>

          <h1>{ticket.title}</h1>

          <p>View the complete information about your support request.</p>
        </div>

        <div className="ticket-details-badges">
          <span className={`priority-badge ${getPriorityClass(ticket.priority)}`}>
            {ticket.priority}
          </span>

          <span className={`status-badge ${getStatusClass(ticket.status)}`}>
            {(ticket.status || "").replaceAll("_", " ")}
          </span>
        </div>
      </div>

      {/* Ticket Status Management */}

      {canUpdateStatus && (
        <section className="ticket-details-card ticket-status-management">

          <div className="ticket-section-heading">
            <ShieldCheck size={19} />
            <h2>Manage Ticket Status</h2>
          </div>

          <p className="ticket-status-description">
            Update the current status of this support ticket.
            {!isAdmin && " Only Admin can close tickets."}
          </p>

          <div className="ticket-status-controls">

            <select
              value={selectedStatus}
              onChange={(e) => {
                setSelectedStatus(e.target.value);
                setStatusMessage("");
                setStatusError("");
              }}
              disabled={updatingStatus}
            >
              {availableStatuses.map((status) => (
                <option key={status} value={status}>
                  {status.replaceAll("_", " ")}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={handleStatusUpdate}
              disabled={
                updatingStatus ||
                selectedStatus === ticket.status
              }
            >
              {updatingStatus ? (
                <RefreshCw className="ticket-details-spinner" size={16} />
              ) : (
                <CheckCircle size={16} />
              )}

              {updatingStatus ? "Updating..." : "Update Status"}
            </button>

          </div>

          {statusMessage && (
            <div className="ticket-status-success">
              <CheckCircle size={17} />
              {statusMessage}
            </div>
          )}

          {statusError && (
            <div className="ticket-comments-error">
              <AlertCircle size={17} />
              {statusError}
            </div>
          )}

        </section>
      )}

      {/* Ticket Assignment - ADMIN only */}

      {isAdmin && (
        <section className="ticket-details-card ticket-assignment-card">

          <div className="ticket-section-heading">
            <UserCheck size={19} />
            <h2>Assign Ticket to Agent</h2>
          </div>

          <p className="ticket-assignment-description">
            Select an available support agent to handle this ticket.
          </p>

          <div className="ticket-assignment-controls">

            <select
              value={selectedAgentId}
              onChange={(e) => {
                setSelectedAgentId(e.target.value);
                setAssignmentMessage("");
                setAssignmentError("");
              }}
              disabled={agentsLoading || assigningAgent}
            >
              <option value="">
                {agentsLoading
                  ? "Loading agents..."
                  : "Select an Agent"}
              </option>

              {agents.map((agent) => (
                <option
                  key={agent.userId}
                  value={agent.userId}
                >
                  {agent.fullName} ({agent.email})
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={handleAssignAgent}
              disabled={
                agentsLoading ||
                assigningAgent ||
                !selectedAgentId ||
                (
                  ticket.assignedToId &&
                  Number(selectedAgentId) === Number(ticket.assignedToId)
                )
              }
            >
              {assigningAgent ? (
                <RefreshCw className="ticket-details-spinner" size={16} />
              ) : (
                <UserCheck size={16} />
              )}

              {assigningAgent ? "Assigning..." : "Assign Ticket"}
            </button>

          </div>

          {agents.length === 0 && !agentsLoading && (
            <p className="ticket-assignment-hint">
              No agents were found. Please check your registered agent accounts.
            </p>
          )}

          {assignmentMessage && (
            <div className="ticket-assignment-success">
              <CheckCircle size={17} />
              {assignmentMessage}
            </div>
          )}

          {assignmentError && (
            <div className="ticket-comments-error">
              <AlertCircle size={17} />
              {assignmentError}
            </div>
          )}

        </section>
      )}

      <div className="ticket-details-grid">

        {/* Ticket Description */}

        <section className="ticket-details-card ticket-description-card">
          <div className="ticket-section-heading">
            <Ticket size={19} />
            <h2>Ticket Description</h2>
          </div>

          <p className="ticket-description-text">
            {ticket.description || "No description provided."}
          </p>
        </section>

        {/* Ticket Information */}

        <section className="ticket-details-card">
          <div className="ticket-section-heading">
            <ShieldCheck size={19} />
            <h2>Ticket Information</h2>
          </div>

          <div className="ticket-detail-list">
            <DetailItem label="Ticket ID" value={ticket.ticketId} />
            <DetailItem label="Category" value={ticket.categoryName} />
            <DetailItem label="Priority" value={ticket.priority} />
            <DetailItem label="Status" value={ticket.status?.replaceAll("_", " ")} />
            <DetailItem label="SLA Policy" value={ticket.slaName} />
          </div>
        </section>

        {/* People */}

        <section className="ticket-details-card">
          <div className="ticket-section-heading">
            <User size={19} />
            <h2>People</h2>
          </div>

          <div className="ticket-detail-list">
            <DetailItem label="Requester" value={ticket.createdByName} />
            <DetailItem label="Requester Email" value={ticket.createdByEmail} />
            <DetailItem label="Assigned Agent" value={ticket.assignedToName} />
          </div>
        </section>

        {/* SLA Information */}

        <section className="ticket-details-card">
          <div className="ticket-section-heading">
            <Clock size={19} />
            <h2>SLA Information</h2>
          </div>

          <div className="ticket-detail-list">
            <DetailItem
              label="Response Deadline"
              value={formatDate(ticket.responseDeadline)}
            />

            <DetailItem
              label="First Response At"
              value={formatDate(ticket.firstResponseAt)}
            />

            <DetailItem
              label="Response SLA Status"
              value={ticket.responseSlaStatus}
            />

            <DetailItem
              label="Resolution Deadline"
              value={formatDate(ticket.resolutionDeadline)}
            />

            <DetailItem
              label="Resolution SLA Status"
              value={ticket.resolutionSlaStatus}
            />

            <DetailItem
              label="Resolution SLA Completed At"
              value={formatDate(ticket.resolutionSlaCompletedAt)}
            />
          </div>
        </section>

        {/* Ticket Timeline */}

        <section className="ticket-details-card ticket-timeline-card">
          <div className="ticket-section-heading">
            <CalendarDays size={19} />
            <h2>Ticket Timeline</h2>
          </div>

          <div className="ticket-detail-list">
            <DetailItem
              label="Created At"
              value={formatDate(ticket.createdAt)}
            />

            <DetailItem
              label="Last Updated"
              value={formatDate(ticket.updatedAt)}
            />

            <DetailItem
              label="Resolved At"
              value={formatDate(ticket.resolvedAt)}
            />

            <DetailItem
              label="Closed At"
              value={formatDate(ticket.closedAt)}
            />
          </div>
        </section>

      </div>

      {/* Audit Trail - ADMIN only */}

      {isAdmin && (
        <section className="ticket-details-card ticket-audit-card">

          <div className="ticket-audit-header">

            <div className="ticket-section-heading">
              <History size={19} />
              <h2>Audit Trail</h2>
            </div>

            <button
              type="button"
              className="ticket-audit-refresh"
              onClick={fetchHistory}
              disabled={historyLoading}
            >
              <RefreshCw
                size={15}
                className={historyLoading ? "ticket-details-spinner" : ""}
              />
              {historyLoading ? "Refreshing..." : "Refresh History"}
            </button>

          </div>

          <p className="ticket-audit-description">
            Track all recorded changes and activities performed on this ticket.
          </p>

          {historyError && (
            <div className="ticket-comments-error">
              <AlertCircle size={17} />
              {historyError}
            </div>
          )}

          {historyLoading && historyRecords.length === 0 ? (
            <div className="ticket-audit-message">
              <RefreshCw
                size={21}
                className="ticket-details-spinner"
              />
              Loading audit history...
            </div>
          ) : historyRecords.length === 0 && !historyError ? (
            <div className="ticket-audit-empty">
              <Activity size={32} />
              <h3>No audit records found</h3>
              <p>
                Changes made to this ticket will appear here.
              </p>
            </div>
          ) : historyRecords.length > 0 ? (
            <div className="ticket-audit-list">

              {[...historyRecords]
                .sort(
                  (a, b) =>
                    new Date(b.changedAt) - new Date(a.changedAt)
                )
                .map((record) => {
                  const historyType = getHistoryType(record);

                  return (
                    <div
                      className="ticket-audit-item"
                      key={record.historyId}
                    >

                      <div className={`ticket-audit-icon ${historyType}`}>
                        {historyType === "status" ? (
                          <RefreshCw size={17} />
                        ) : historyType === "assignment" ? (
                          <UserCheck size={17} />
                        ) : historyType === "priority" ? (
                          <ShieldCheck size={17} />
                        ) : (
                          <Activity size={17} />
                        )}
                      </div>

                      <div className="ticket-audit-content">

                        <div className="ticket-audit-meta">
                          <strong>
                            {record.changedByUserName || "Unknown User"}
                          </strong>

                          <span>
                            {formatDate(record.changedAt)}
                          </span>
                        </div>

                        <p className="ticket-audit-description-text">
                          {getHistoryDescription(record)}
                        </p>

                        {(record.oldStatus || record.newStatus) && (
                          <div className="ticket-audit-change">
                            <span className="ticket-audit-value old">
                              {record.oldStatus || "Not available"}
                            </span>

                            <ArrowRight size={15} />

                            <span className="ticket-audit-value new">
                              {record.newStatus || "Not available"}
                            </span>
                          </div>
                        )}

                        {(record.oldPriority || record.newPriority) && (
                          <div className="ticket-audit-change">
                            <span className="ticket-audit-value old">
                              {record.oldPriority || "Not available"}
                            </span>

                            <ArrowRight size={15} />

                            <span className="ticket-audit-value new">
                              {record.newPriority || "Not available"}
                            </span>
                          </div>
                        )}

                        {(record.oldAssignedToId || record.newAssignedToId) && (
                          <div className="ticket-audit-assignment-details">

                            <div>
                              <span>Previous Agent</span>
                              <strong>
                                {record.oldAssignedToName || "Unassigned"}
                              </strong>
                            </div>

                            <ArrowRight size={15} />

                            <div>
                              <span>New Agent</span>
                              <strong>
                                {record.newAssignedToName || "Unassigned"}
                              </strong>
                            </div>

                          </div>
                        )}

                        <span className="ticket-audit-record-id">
                          History ID: {record.historyId}
                        </span>

                      </div>

                    </div>
                  );
                })}

            </div>
          ) : null}

        </section>
      )}

      {/* File Attachments */}

      <TicketAttachments />

      {/* Comments Section */}

      <section className="ticket-details-card ticket-comments-card">

        <div className="ticket-section-heading">
          <MessageSquare size={19} />
          <h2>Comments ({comments.length})</h2>
        </div>

        <form className="ticket-comment-form" onSubmit={handleAddComment}>
          <textarea
            value={commentText}
            onChange={(e) => setCommentText(e.target.value)}
            placeholder="Write your comment or update..."
            rows={4}
            maxLength={2000}
            disabled={submittingComment}
          />

          <div className="ticket-comment-form-footer">
            <span>{commentText.length}/2000 characters</span>

            <button
              type="submit"
              disabled={submittingComment || !commentText.trim()}
            >
              {submittingComment ? (
                <RefreshCw className="ticket-details-spinner" size={16} />
              ) : (
                <Send size={16} />
              )}
              {submittingComment ? "Sending..." : "Add Comment"}
            </button>
          </div>
        </form>

        {commentsError && (
          <div className="ticket-comments-error">
            <AlertCircle size={17} />
            {commentsError}
          </div>
        )}

        <div className="ticket-comments-list">

          {commentsLoading ? (
            <div className="ticket-comments-message">
              <RefreshCw className="ticket-details-spinner" size={20} />
              Loading comments...
            </div>
          ) : comments.length === 0 ? (
            <div className="ticket-comments-empty">
              <MessageSquare size={30} />
              <h3>No comments yet</h3>
              <p>Be the first to add a comment to this ticket.</p>
            </div>
          ) : (
            comments.map((comment) => (
              <div className="ticket-comment-item" key={comment.commentId}>
                <div className="ticket-comment-avatar">
                  <UserCircle size={22} />
                </div>

                <div className="ticket-comment-content">
                  <div className="ticket-comment-meta">
                    <strong>{comment.userName || "User"}</strong>
                    <span>{formatDate(comment.createdAt)}</span>
                  </div>

                  <p>{comment.commentText}</p>
                </div>
              </div>
            ))
          )}

        </div>

        <button
          type="button"
          className="ticket-comments-refresh"
          onClick={fetchComments}
          disabled={commentsLoading}
        >
          <RefreshCw size={15} />
          Refresh Comments
        </button>

      </section>

      <div className="ticket-details-footer">
        <span>
          Ticket Number: {ticket.ticketNumber}
        </span>

        <button onClick={fetchTicket} disabled={loading}>
          <RefreshCw size={15} />
          Refresh Details
        </button>
      </div>

    </div>
  );
}

export default TicketDetails;
