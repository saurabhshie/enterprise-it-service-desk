
import { useEffect, useMemo, useState } from "react";
import "./Agents.css";

const API_URL = "http://localhost:8080/api/users";

function cleanAgentName(name) {
  if (!name) return "Unknown Agent";

  const cleanedName = String(name).trim();

  // Remove an accidental duplicated first character, e.g. TTest Agent.
  if (
    cleanedName.length > 2 &&
    cleanedName[0].toLowerCase() === cleanedName[1].toLowerCase()
  ) {
    return cleanedName.slice(1);
  }

  return cleanedName;
}

function Agents() {
  const [agents, setAgents] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showCreateForm, setShowCreateForm] = useState(false);
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState("");
  const [createSuccess, setCreateSuccess] = useState("");

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    password: "",
    department: "",
  });

  const getAuthHeaders = () => {
    const token = localStorage.getItem("token");
    const tokenType = localStorage.getItem("tokenType") || "Bearer";

    return {
      Authorization: `${tokenType} ${token}`,
      "Content-Type": "application/json",
    };
  };

  const fetchAgents = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(API_URL, {
        method: "GET",
        headers: getAuthHeaders(),
      });

      if (!response.ok) {
        throw new Error(
          response.status === 403
            ? "You do not have permission to view agents."
            : `Unable to load agents. Server error: ${response.status}`
        );
      }

      const data = await response.json();

      const agentList = Array.isArray(data)
        ? data.filter(
            (user) =>
              (user.roleName || "").toUpperCase().replace(/^ROLE_/, "") ===
              "AGENT"
          )
        : [];

      setAgents(agentList);
    } catch (err) {
      setError(err.message || "Something went wrong while loading agents.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAgents();
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;

    setFormData((previousData) => ({
      ...previousData,
      [name]: value,
    }));

    setCreateError("");
    setCreateSuccess("");
  };

  const handleCreateAgent = async (e) => {
    e.preventDefault();

    try {
      setCreating(true);
      setCreateError("");
      setCreateSuccess("");

      const payload = {
        fullName: formData.fullName.trim(),
        email: formData.email.trim(),
        password: formData.password,
        roleId: 2,
        department: formData.department.trim(),
      };

      const response = await fetch(`${API_URL}/admin`, {
        method: "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify(payload),
      });

      const responseData = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(
          responseData?.message ||
            responseData?.error ||
            (response.status === 403
              ? "Only an Admin can create support agents."
              : `Unable to create agent. Server error: ${response.status}`)
        );
      }

      setCreateSuccess(
        `${responseData?.fullName || payload.fullName} has been created successfully.`
      );

      setFormData({
        fullName: "",
        email: "",
        password: "",
        department: "",
      });

      setShowCreateForm(false);

      await fetchAgents();
    } catch (err) {
      setCreateError(
        err.message || "Something went wrong while creating the agent."
      );
    } finally {
      setCreating(false);
    }
  };

  const handleCancelCreate = () => {
    setShowCreateForm(false);
    setCreateError("");
    setFormData({
      fullName: "",
      email: "",
      password: "",
      department: "",
    });
  };

  const filteredAgents = useMemo(() => {
    const search = searchTerm.toLowerCase().trim();

    return agents.filter((agent) => {
      const name = cleanAgentName(agent.fullName);

      return (
        name.toLowerCase().includes(search) ||
        (agent.email || "").toLowerCase().includes(search) ||
        (agent.department || "").toLowerCase().includes(search)
      );
    });
  }, [agents, searchTerm]);

  return (
    <div className="agents-page">
      <div className="agents-header">
        <div>
          <span className="agents-eyebrow">MANAGEMENT</span>
          <h1>Agents Management</h1>
          <p>View and manage your IT support team.</p>
        </div>

        <div className="agents-header-actions">
          <button
            className="agents-create-btn"
            onClick={() => {
              setShowCreateForm(!showCreateForm);
              setCreateError("");
              setCreateSuccess("");
            }}
            disabled={creating}
          >
            <span>＋</span> Create New Agent
          </button>

          <button
            className="agents-refresh-btn"
            onClick={fetchAgents}
            disabled={loading || creating}
          >
            <span>↻</span> Refresh
          </button>
        </div>
      </div>

      {createSuccess && (
        <div className="agents-alert agents-alert-success">
          <span>✓</span>
          <p>{createSuccess}</p>
          <button
            type="button"
            onClick={() => setCreateSuccess("")}
            aria-label="Dismiss success message"
          >
            ×
          </button>
        </div>
      )}

      {createError && (
        <div className="agents-alert agents-alert-error">
          <span>!</span>
          <p>{createError}</p>
          <button
            type="button"
            onClick={() => setCreateError("")}
            aria-label="Dismiss error message"
          >
            ×
          </button>
        </div>
      )}

      {showCreateForm && (
        <div className="agents-create-card">
          <div className="agents-create-heading">
            <div>
              <span className="agents-create-icon">＋</span>
              <div>
                <h2>Create Support Agent</h2>
                <p>Add a new member to your IT support team.</p>
              </div>
            </div>

            <button
              type="button"
              className="agents-close-btn"
              onClick={handleCancelCreate}
              disabled={creating}
              aria-label="Close form"
            >
              ×
            </button>
          </div>

          <form onSubmit={handleCreateAgent}>
            <div className="agents-form-grid">
              <div className="agents-form-group">
                <label htmlFor="agent-fullName">Full Name *</label>
                <input
                  id="agent-fullName"
                  type="text"
                  name="fullName"
                  placeholder="Enter agent's full name"
                  value={formData.fullName}
                  onChange={handleInputChange}
                  required
                  maxLength={100}
                  autoComplete="name"
                />
              </div>

              <div className="agents-form-group">
                <label htmlFor="agent-email">Email Address *</label>
                <input
                  id="agent-email"
                  type="email"
                  name="email"
                  placeholder="agent@example.com"
                  value={formData.email}
                  onChange={handleInputChange}
                  required
                  autoComplete="email"
                />
              </div>

              <div className="agents-form-group">
                <label htmlFor="agent-password">Password *</label>
                <input
                  id="agent-password"
                  type="password"
                  name="password"
                  placeholder="Minimum 8 characters"
                  value={formData.password}
                  onChange={handleInputChange}
                  required
                  minLength={8}
                  autoComplete="new-password"
                />
                <small>Password must contain at least 8 characters.</small>
              </div>

              <div className="agents-form-group">
                <label htmlFor="agent-department">Department *</label>
                <input
                  id="agent-department"
                  type="text"
                  name="department"
                  placeholder="e.g. IT Support"
                  value={formData.department}
                  onChange={handleInputChange}
                  required
                  maxLength={100}
                />
              </div>
            </div>

            <div className="agents-form-note">
              <span>ⓘ</span>
              <p>
                The new agent account will be created with AGENT role and
                approved account status.
              </p>
            </div>

            <div className="agents-form-actions">
              <button
                type="button"
                className="agents-cancel-btn"
                onClick={handleCancelCreate}
                disabled={creating}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="agents-submit-btn"
                disabled={creating}
              >
                {creating ? "Creating Agent..." : "Create Agent"}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="agents-summary">
        <div className="agents-summary-icon">👥</div>
        <div>
          <p>Total Support Agents</p>
          <h2>{agents.length}</h2>
        </div>
      </div>

      <div className="agents-content">
        <div className="agents-toolbar">
          <div>
            <h2>Support Team</h2>
            <p>List of registered support agents</p>
          </div>

          <div className="agents-search">
            <span>⌕</span>
            <input
              type="text"
              placeholder="Search by name, email or department..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        {loading ? (
          <div className="agents-message">
            <div className="agents-loader"></div>
            <p>Loading agents...</p>
          </div>
        ) : error ? (
          <div className="agents-message agents-error">
            <h3>Unable to load agents</h3>
            <p>{error}</p>
            <button onClick={fetchAgents}>Try Again</button>
          </div>
        ) : filteredAgents.length === 0 ? (
          <div className="agents-message">
            <div className="agents-empty-icon">👤</div>
            <h3>
              {agents.length === 0
                ? "No Agents Found"
                : "No Matching Agents"}
            </h3>
            <p>
              {agents.length === 0
                ? "There are currently no registered support agents."
                : "Try searching with another name, email or department."}
            </p>
          </div>
        ) : (
          <>
            <div className="agents-table-wrapper">
              <table className="agents-table">
                <thead>
                  <tr>
                    <th>AGENT</th>
                    <th>EMAIL ADDRESS</th>
                    <th>DEPARTMENT</th>
                    <th>ROLE</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredAgents.map((agent) => {
                    const displayName = cleanAgentName(agent.fullName);

                    return (
                      <tr key={agent.userId}>
                        <td>
                          <div className="agent-name-cell">
                            <div className="agent-avatar">
                              {displayName.charAt(0).toUpperCase()}
                            </div>
                            <span>{displayName}</span>
                          </div>
                        </td>

                        <td>{agent.email || "Not available"}</td>

                        <td>{agent.department || "Not assigned"}</td>

                        <td>
                          <span className="agent-role-badge">AGENT</span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="agents-footer">
              Showing {filteredAgents.length} of {agents.length} agents
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default Agents;
