
import { useEffect, useMemo, useState } from "react";
import "./UserApprovals.css";

const API_URL = "http://localhost:8080/api/users";

function normalizeRole(roleName) {
  return (roleName || "REQUESTER").replace(/^ROLE_/i, "").toUpperCase();
}

function UserApprovals() {
  const [users, setUsers] = useState([]);
  const [allUsers, setAllUsers] = useState([]);

  const [searchTerm, setSearchTerm] = useState("");
  const [userSearchTerm, setUserSearchTerm] = useState("");

  const [loading, setLoading] = useState(true);
  const [usersLoading, setUsersLoading] = useState(true);

  const [error, setError] = useState("");
  const [usersError, setUsersError] = useState("");
  const [actionError, setActionError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const [processingId, setProcessingId] = useState(null);
  const [roleProcessingId, setRoleProcessingId] = useState(null);

  const [roleDrafts, setRoleDrafts] = useState({});

  // Create Admin modal state
  const [showCreateAdminModal, setShowCreateAdminModal] = useState(false);
  const [creatingAdmin, setCreatingAdmin] = useState(false);
  const [createAdminError, setCreateAdminError] = useState("");

  const [adminForm, setAdminForm] = useState({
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

  // Fetch pending registrations
  const fetchPendingUsers = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(`${API_URL}/pending`, {
        method: "GET",
        headers: getAuthHeaders(),
      });

      const responseData = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(
          responseData?.message ||
            responseData?.error ||
            (response.status === 403
              ? "Only an Admin can view pending registrations."
              : `Unable to load pending users. Server error: ${response.status}`)
        );
      }

      setUsers(Array.isArray(responseData) ? responseData : []);
    } catch (err) {
      setError(err.message || "Unable to load pending registrations.");
    } finally {
      setLoading(false);
    }
  };

  // Fetch all registered users for role management
  const fetchAllUsers = async () => {
    try {
      setUsersLoading(true);
      setUsersError("");

      const response = await fetch(API_URL, {
        method: "GET",
        headers: getAuthHeaders(),
      });

      const responseData = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(
          responseData?.message ||
            responseData?.error ||
            (response.status === 403
              ? "Only an Admin can view all users."
              : `Unable to load users. Server error: ${response.status}`)
        );
      }

      const fetchedUsers = Array.isArray(responseData) ? responseData : [];

      setAllUsers(fetchedUsers);

      const drafts = {};
      fetchedUsers.forEach((user) => {
        drafts[user.userId] = normalizeRole(user.roleName);
      });

      setRoleDrafts(drafts);
    } catch (err) {
      setUsersError(err.message || "Unable to load registered users.");
    } finally {
      setUsersLoading(false);
    }
  };

  const refreshAllData = async () => {
    await Promise.all([fetchPendingUsers(), fetchAllUsers()]);
  };

  useEffect(() => {
    refreshAllData();
  }, []);

  // Open Create Admin modal
  const openCreateAdminModal = () => {
    setCreateAdminError("");
    setActionError("");
    setShowCreateAdminModal(true);
  };

  // Close Create Admin modal
  const closeCreateAdminModal = () => {
    if (creatingAdmin) return;

    setShowCreateAdminModal(false);
    setCreateAdminError("");
    setAdminForm({
      fullName: "",
      email: "",
      password: "",
      department: "",
    });
  };

  // Handle Create Admin form input
  const handleAdminFormChange = (event) => {
    const { name, value } = event.target;

    setAdminForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // Create new Admin directly through backend
  const handleCreateAdmin = async (event) => {
    event.preventDefault();

    setCreateAdminError("");
    setSuccessMessage("");
    setActionError("");

    try {
      setCreatingAdmin(true);

      const response = await fetch(`${API_URL}/admin`, {
        method: "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify({
          fullName: adminForm.fullName.trim(),
          email: adminForm.email.trim(),
          password: adminForm.password,
          roleId: 1,
          department: adminForm.department.trim() || null,
        }),
      });

      const responseData = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(
          responseData?.message ||
            responseData?.error ||
            (response.status === 403
              ? "Only an Admin can create another Admin."
              : `Unable to create Admin. Server error: ${response.status}`)
        );
      }

      setSuccessMessage(
        `${responseData?.fullName || adminForm.fullName} has been created successfully as an Admin.`
      );

      setAdminForm({
        fullName: "",
        email: "",
        password: "",
        department: "",
      });

      setShowCreateAdminModal(false);

      await fetchAllUsers();
    } catch (err) {
      setCreateAdminError(
        err.message || "Something went wrong while creating the Admin."
      );
    } finally {
      setCreatingAdmin(false);
    }
  };

  // Approve or reject registration
  const handleUserAction = async (user, action) => {
    const actionName = action === "approve" ? "approve" : "reject";

    const confirmed = window.confirm(
      `Are you sure you want to ${actionName} ${user.fullName || "this user"}?`
    );

    if (!confirmed) return;

    try {
      setProcessingId(user.userId);
      setActionError("");
      setSuccessMessage("");

      const response = await fetch(
        `${API_URL}/${user.userId}/${actionName}`,
        {
          method: "PUT",
          headers: getAuthHeaders(),
        }
      );

      const responseData = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(
          responseData?.message ||
            responseData?.error ||
            `Unable to ${actionName} this registration. Server error: ${response.status}`
        );
      }

      setSuccessMessage(
        `${user.fullName || "User"} has been ${actionName}d successfully.`
      );

      await Promise.all([fetchPendingUsers(), fetchAllUsers()]);
    } catch (err) {
      setActionError(
        err.message ||
          `Something went wrong while trying to ${actionName} the user.`
      );
    } finally {
      setProcessingId(null);
    }
  };

  // Update selected role in the role management table
  const handleRoleDraftChange = (userId, roleName) => {
    setRoleDrafts((previous) => ({
      ...previous,
      [userId]: roleName,
    }));
  };

  // Save role change through existing backend API
  const handleRoleUpdate = async (user) => {
    const newRole = roleDrafts[user.userId];
    const currentRole = normalizeRole(user.roleName);

    if (!newRole || newRole === currentRole) return;

    const confirmed = window.confirm(
      `Change ${user.fullName}'s role from ${currentRole} to ${newRole}?`
    );

    if (!confirmed) return;

    try {
      setRoleProcessingId(user.userId);
      setActionError("");
      setSuccessMessage("");

      const response = await fetch(`${API_URL}/${user.userId}/role`, {
        method: "PUT",
        headers: getAuthHeaders(),
        body: JSON.stringify({
          roleName: newRole,
        }),
      });

      const responseData = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(
          responseData?.message ||
            responseData?.error ||
            (response.status === 403
              ? "You do not have permission to change this user's role."
              : `Unable to update role. Server error: ${response.status}`)
        );
      }

      const updatedRole = normalizeRole(
        responseData?.roleName || newRole
      );

      setAllUsers((previous) =>
        previous.map((item) =>
          item.userId === user.userId
            ? { ...item, ...responseData, roleName: updatedRole }
            : item
        )
      );

      setRoleDrafts((previous) => ({
        ...previous,
        [user.userId]: updatedRole,
      }));

      setSuccessMessage(
        `${user.fullName}'s role has been updated to ${updatedRole} successfully.`
      );
    } catch (err) {
      setRoleDrafts((previous) => ({
        ...previous,
        [user.userId]: currentRole,
      }));

      setActionError(
        err.message || "Something went wrong while updating the user role."
      );
    } finally {
      setRoleProcessingId(null);
    }
  };

  // Search pending registrations
  const filteredUsers = useMemo(() => {
    const search = searchTerm.toLowerCase().trim();

    return users.filter((user) => {
      return (
        (user.fullName || "").toLowerCase().includes(search) ||
        (user.email || "").toLowerCase().includes(search) ||
        (user.department || "").toLowerCase().includes(search)
      );
    });
  }, [users, searchTerm]);

  // Search all registered users
  const filteredAllUsers = useMemo(() => {
    const search = userSearchTerm.toLowerCase().trim();

    return allUsers.filter((user) => {
      return (
        (user.fullName || "").toLowerCase().includes(search) ||
        (user.email || "").toLowerCase().includes(search) ||
        (user.department || "").toLowerCase().includes(search) ||
        normalizeRole(user.roleName).toLowerCase().includes(search) ||
        (user.approvalStatus || "").toLowerCase().includes(search)
      );
    });
  }, [allUsers, userSearchTerm]);

  return (
    <div className="user-approvals-page">
      <div className="user-approvals-header">
        <div>
          <span className="user-approvals-eyebrow">USER MANAGEMENT</span>
          <h1>User Approvals</h1>
          <p>
            Review registrations, create Admin accounts and manage user roles.
          </p>
        </div>

        <div className="user-approvals-header-actions">
          <button
            type="button"
            className="user-approvals-create-btn"
            onClick={openCreateAdminModal}
            disabled={
              creatingAdmin ||
              processingId !== null ||
              roleProcessingId !== null
            }
          >
            <span>＋</span> Create New Admin
          </button>

          <button
            type="button"
            className="user-approvals-refresh-btn"
            onClick={refreshAllData}
            disabled={
              loading ||
              usersLoading ||
              processingId !== null ||
              roleProcessingId !== null
            }
          >
            ↻ Refresh
          </button>
        </div>
      </div>

      {successMessage && (
        <div className="user-approvals-alert success">
          <span>✓</span>
          <p>{successMessage}</p>
          <button
            type="button"
            onClick={() => setSuccessMessage("")}
            aria-label="Dismiss success message"
          >
            ×
          </button>
        </div>
      )}

      {actionError && (
        <div className="user-approvals-alert error">
          <span>!</span>
          <p>{actionError}</p>
          <button
            type="button"
            onClick={() => setActionError("")}
            aria-label="Dismiss error message"
          >
            ×
          </button>
        </div>
      )}

      {/* Pending Registration Summary */}
      <div className="user-approvals-summary">
        <div className="user-approvals-summary-icon">👥</div>
        <div>
          <p>Pending Registrations</p>
          <h2>{users.length}</h2>
        </div>
      </div>

      {/* Registration Requests */}
      <div className="user-approvals-content">
        <div className="user-approvals-toolbar">
          <div>
            <h2>Registration Requests</h2>
            <p>Users waiting for Admin approval</p>
          </div>

          <div className="user-approvals-search">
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
          <div className="user-approvals-message">
            <div className="user-approvals-loader"></div>
            <p>Loading pending registrations...</p>
          </div>
        ) : error ? (
          <div className="user-approvals-message error">
            <h3>Unable to load registrations</h3>
            <p>{error}</p>
            <button onClick={fetchPendingUsers}>Try Again</button>
          </div>
        ) : filteredUsers.length === 0 ? (
          <div className="user-approvals-message">
            <div className="user-approvals-empty-icon">✓</div>
            <h3>
              {users.length === 0
                ? "No Pending Registrations"
                : "No Matching Users"}
            </h3>
            <p>
              {users.length === 0
                ? "All registration requests have been reviewed."
                : "Try searching with another name, email or department."}
            </p>
          </div>
        ) : (
          <>
            <div className="user-approvals-table-wrapper">
              <table className="user-approvals-table">
                <thead>
                  <tr>
                    <th>USER</th>
                    <th>EMAIL ADDRESS</th>
                    <th>DEPARTMENT</th>
                    <th>ROLE</th>
                    <th>STATUS</th>
                    <th>ACTIONS</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredUsers.map((user) => {
                    const isProcessing = processingId === user.userId;

                    return (
                      <tr key={user.userId}>
                        <td>
                          <div className="approval-user-cell">
                            <div className="approval-user-avatar">
                              {(user.fullName || "?")
                                .charAt(0)
                                .toUpperCase()}
                            </div>
                            <span>{user.fullName || "Unknown User"}</span>
                          </div>
                        </td>

                        <td>{user.email || "Not available"}</td>
                        <td>{user.department || "Not assigned"}</td>
                        <td>{normalizeRole(user.roleName)}</td>

                        <td>
                          <span className="approval-pending-badge">
                            PENDING
                          </span>
                        </td>

                        <td>
                          <div className="approval-action-buttons">
                            <button
                              type="button"
                              className="approval-approve-btn"
                              onClick={() =>
                                handleUserAction(user, "approve")
                              }
                              disabled={processingId !== null}
                            >
                              {isProcessing ? "Processing..." : "Approve"}
                            </button>

                            <button
                              type="button"
                              className="approval-reject-btn"
                              onClick={() =>
                                handleUserAction(user, "reject")
                              }
                              disabled={processingId !== null}
                            >
                              {isProcessing ? "Please wait..." : "Reject"}
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="user-approvals-footer">
              Showing {filteredUsers.length} of {users.length} pending
              registrations
            </div>
          </>
        )}
      </div>

      {/* Existing User Role Management */}
      <div className="user-approvals-content role-management-section">
        <div className="user-approvals-toolbar">
          <div>
            <h2>Existing User Role Management</h2>
            <p>
              View registered users and change their roles. Only approved
              users can be updated.
            </p>
          </div>

          <div className="user-approvals-search">
            <span>⌕</span>
            <input
              type="text"
              placeholder="Search name, email, role or status..."
              value={userSearchTerm}
              onChange={(e) => setUserSearchTerm(e.target.value)}
            />
          </div>
        </div>

        {usersLoading ? (
          <div className="user-approvals-message">
            <div className="user-approvals-loader"></div>
            <p>Loading registered users...</p>
          </div>
        ) : usersError ? (
          <div className="user-approvals-message error">
            <h3>Unable to load users</h3>
            <p>{usersError}</p>
            <button onClick={fetchAllUsers}>Try Again</button>
          </div>
        ) : filteredAllUsers.length === 0 ? (
          <div className="user-approvals-message">
            <div className="user-approvals-empty-icon">✓</div>
            <h3>
              {allUsers.length === 0
                ? "No Registered Users"
                : "No Matching Users"}
            </h3>
            <p>
              {allUsers.length === 0
                ? "Registered users will appear here."
                : "Try another search term."}
            </p>
          </div>
        ) : (
          <>
            <div className="user-approvals-table-wrapper">
              <table className="user-approvals-table role-management-table">
                <thead>
                  <tr>
                    <th>USER</th>
                    <th>EMAIL ADDRESS</th>
                    <th>DEPARTMENT</th>
                    <th>CURRENT ROLE</th>
                    <th>APPROVAL STATUS</th>
                    <th>NEW ROLE</th>
                    <th>ACTION</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredAllUsers.map((user) => {
                    const currentRole = normalizeRole(user.roleName);
                    const selectedRole =
                      roleDrafts[user.userId] || currentRole;
                    const isProcessing =
                      roleProcessingId === user.userId;
                    const isApproved =
                      (user.approvalStatus || "").toUpperCase() ===
                      "APPROVED";
                    const hasRoleChanged =
                      selectedRole !== currentRole;

                    return (
                      <tr key={user.userId}>
                        <td>
                          <div className="approval-user-cell">
                            <div className="approval-user-avatar">
                              {(user.fullName || "?")
                                .charAt(0)
                                .toUpperCase()}
                            </div>
                            <span>{user.fullName || "Unknown User"}</span>
                          </div>
                        </td>

                        <td>{user.email || "Not available"}</td>
                        <td>{user.department || "Not assigned"}</td>

                        <td>
                          <span
                            className={`role-current-badge role-${currentRole.toLowerCase()}`}
                          >
                            {currentRole}
                          </span>
                        </td>

                        <td>
                          <span
                            className={`role-status-badge ${
                              isApproved ? "approved" : "not-approved"
                            }`}
                          >
                            {user.approvalStatus || "UNKNOWN"}
                          </span>
                        </td>

                        <td>
                          <select
                            className="role-management-select"
                            value={selectedRole}
                            onChange={(e) =>
                              handleRoleDraftChange(
                                user.userId,
                                e.target.value
                              )
                            }
                            disabled={
                              !isApproved ||
                              roleProcessingId !== null ||
                              processingId !== null
                            }
                            aria-label={`Select new role for ${user.fullName}`}
                          >
                            <option value="REQUESTER">REQUESTER</option>
                            <option value="AGENT">AGENT</option>
                            <option value="ADMIN">ADMIN</option>
                          </select>
                        </td>

                        <td>
                          <button
                            type="button"
                            className="role-save-btn"
                            onClick={() => handleRoleUpdate(user)}
                            disabled={
                              !isApproved ||
                              !hasRoleChanged ||
                              roleProcessingId !== null ||
                              processingId !== null
                            }
                          >
                            {isProcessing ? "Saving..." : "Save Role"}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="user-approvals-footer">
              Showing {filteredAllUsers.length} of {allUsers.length} registered
              users. Role changes are restricted to approved accounts.
            </div>
          </>
        )}
      </div>

      {/* Create New Admin Modal */}
      {showCreateAdminModal && (
        <div className="create-admin-modal-overlay">
          <div
            className="create-admin-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="create-admin-title"
          >
            <div className="create-admin-modal-header">
              <div>
                <span className="user-approvals-eyebrow">
                  ADMIN MANAGEMENT
                </span>
                <h2 id="create-admin-title">Create New Admin</h2>
                <p>Create an approved Admin account for your HelpDesk.</p>
              </div>

              <button
                type="button"
                className="create-admin-close-btn"
                onClick={closeCreateAdminModal}
                disabled={creatingAdmin}
                aria-label="Close modal"
              >
                ×
              </button>
            </div>

            {createAdminError && (
              <div className="user-approvals-alert error create-admin-form-error">
                <span>!</span>
                <p>{createAdminError}</p>
              </div>
            )}

            <form onSubmit={handleCreateAdmin}>
              <div className="create-admin-form-group">
                <label htmlFor="admin-full-name">Full Name</label>
                <input
                  id="admin-full-name"
                  type="text"
                  name="fullName"
                  placeholder="Enter full name"
                  value={adminForm.fullName}
                  onChange={handleAdminFormChange}
                  required
                  maxLength={100}
                />
              </div>

              <div className="create-admin-form-group">
                <label htmlFor="admin-email">Email Address</label>
                <input
                  id="admin-email"
                  type="email"
                  name="email"
                  placeholder="Enter email address"
                  value={adminForm.email}
                  onChange={handleAdminFormChange}
                  required
                />
              </div>

              <div className="create-admin-form-group">
                <label htmlFor="admin-password">Password</label>
                <input
                  id="admin-password"
                  type="password"
                  name="password"
                  placeholder="Minimum 8 characters"
                  value={adminForm.password}
                  onChange={handleAdminFormChange}
                  required
                  minLength={8}
                  autoComplete="new-password"
                />
                <small>Password must contain at least 8 characters.</small>
              </div>

              <div className="create-admin-form-group">
                <label htmlFor="admin-department">
                  Department <span>(Optional)</span>
                </label>
                <input
                  id="admin-department"
                  type="text"
                  name="department"
                  placeholder="e.g. IT"
                  value={adminForm.department}
                  onChange={handleAdminFormChange}
                  maxLength={100}
                />
              </div>

              <div className="create-admin-info">
                <span>✓</span>
                <p>
                  This account will be created with the ADMIN role and
                  APPROVED status. The password will be securely encrypted.
                </p>
              </div>

              <div className="create-admin-modal-actions">
                <button
                  type="button"
                  className="create-admin-cancel-btn"
                  onClick={closeCreateAdminModal}
                  disabled={creatingAdmin}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="create-admin-submit-btn"
                  disabled={creatingAdmin}
                >
                  {creatingAdmin ? "Creating Admin..." : "Create Admin"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default UserApprovals;
