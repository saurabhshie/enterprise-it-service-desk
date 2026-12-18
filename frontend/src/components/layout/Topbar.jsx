
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  Search,
  Bell,
  CircleHelp,
  ChevronDown,
  LogOut,
  User,
  Ticket,
  X,
  CheckCheck
} from "lucide-react";

function Topbar() {
  const navigate = useNavigate();

  const [showProfileMenu, setShowProfileMenu] = useState(false);

  // Search states
  const [searchTerm, setSearchTerm] = useState("");
  const [tickets, setTickets] = useState([]);
  const [showSearchResults, setShowSearchResults] = useState(false);
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchError, setSearchError] = useState("");

  // Notification states
  const [notifications, setNotifications] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [notificationLoading, setNotificationLoading] = useState(false);
  const [notificationError, setNotificationError] = useState("");
  const [notificationActionLoading, setNotificationActionLoading] = useState(false);

  // Get logged-in user information
  const email = localStorage.getItem("userEmail") || "User";
  const role = localStorage.getItem("userRole") || "REQUESTER";

  const formattedRole =
    role.charAt(0).toUpperCase() +
    role.slice(1).toLowerCase();

  // Generate avatar initials
  const avatarInitials = email
    .split("@")[0]
    .split(/[._\s-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("") || "U";

  // Fetch tickets for search
  useEffect(() => {
    const fetchTicketsForSearch = async () => {
      try {
        setSearchLoading(true);
        setSearchError("");

        const token = localStorage.getItem("token");

        const response = await fetch(
          "http://localhost:8080/api/tickets",
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );

        if (!response.ok) {
          throw new Error("Unable to load tickets for search.");
        }

        const data = await response.json();

        setTickets(Array.isArray(data) ? data : []);

      } catch (error) {
        console.error("Ticket search error:", error);
        setSearchError(error.message);
      } finally {
        setSearchLoading(false);
      }
    };

    if (localStorage.getItem("token")) {
      fetchTicketsForSearch();
    }
  }, []);

  // Filter tickets based on search input
  const filteredTickets = tickets.filter((ticket) => {
    const search = searchTerm.trim().toLowerCase();

    if (!search) return false;

    return (
      (ticket.ticketNumber || "").toLowerCase().includes(search) ||
      (ticket.title || "").toLowerCase().includes(search) ||
      (ticket.createdByName || "").toLowerCase().includes(search) ||
      (ticket.assignedToName || "").toLowerCase().includes(search) ||
      (ticket.status || "").toLowerCase().includes(search) ||
      (ticket.priority || "").toLowerCase().includes(search)
    );
  }).slice(0, 7);

  // Open selected ticket
  const handleTicketClick = (ticketId) => {
    setSearchTerm("");
    setShowSearchResults(false);
    navigate(`/tickets/${ticketId}`);
  };

  // Fetch notifications from backend
  const fetchNotifications = async () => {
    try {
      setNotificationLoading(true);
      setNotificationError("");

      const token = localStorage.getItem("token");

      const response = await fetch(
        "http://localhost:8080/api/notifications",
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      if (!response.ok) {
        throw new Error("Unable to load notifications.");
      }

      const data = await response.json();

      setNotifications(Array.isArray(data) ? data : []);

    } catch (error) {
      console.error("Notification fetch error:", error);
      setNotificationError(error.message);
    } finally {
      setNotificationLoading(false);
    }
  };

  // Fetch notifications when Topbar loads
  useEffect(() => {
    if (localStorage.getItem("token")) {
      fetchNotifications();
    }
  }, []);

  // Calculate unread notification count
  const unreadCount = notifications.filter(
    (notification) => !notification.isRead
  ).length;

  // Open notification panel and refresh notifications
  const handleNotificationClick = () => {
    const willOpen = !showNotifications;

    setShowNotifications(willOpen);
    setShowProfileMenu(false);

    if (willOpen) {
      fetchNotifications();
    }
  };

  // Mark individual notification as read
  const handleMarkAsRead = async (notification) => {
    try {
      const token = localStorage.getItem("token");

      if (!notification.isRead) {
        const response = await fetch(
          `http://localhost:8080/api/notifications/${notification.notificationId}/read`,
          {
            method: "PUT",
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );

        if (!response.ok) {
          throw new Error("Unable to mark notification as read.");
        }

        setNotifications((previousNotifications) =>
          previousNotifications.map((item) =>
            item.notificationId === notification.notificationId
              ? { ...item, isRead: true }
              : item
          )
        );
      }

      setShowNotifications(false);

      if (notification.ticketId) {
        navigate(`/tickets/${notification.ticketId}`);
      }

    } catch (error) {
      console.error("Mark notification as read error:", error);
      setNotificationError(error.message);
    }
  };

  // Mark all notifications as read
  const handleMarkAllAsRead = async () => {
    try {
      setNotificationActionLoading(true);
      setNotificationError("");

      const token = localStorage.getItem("token");

      const response = await fetch(
        "http://localhost:8080/api/notifications/read-all",
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      if (!response.ok) {
        throw new Error("Unable to mark all notifications as read.");
      }

      setNotifications((previousNotifications) =>
        previousNotifications.map((notification) => ({
          ...notification,
          isRead: true
        }))
      );

    } catch (error) {
      console.error("Mark all notifications as read error:", error);
      setNotificationError(error.message);
    } finally {
      setNotificationActionLoading(false);
    }
  };

  // Logout functionality
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("tokenType");
    localStorage.removeItem("userEmail");
    localStorage.removeItem("userRole");

    setShowProfileMenu(false);

    navigate("/login", { replace: true });
  };

  return (
    <header className="topbar">

      <div className="topbar-left">
        <div className="breadcrumb">
          <span>Workspace</span>
          <span className="breadcrumb-divider">/</span>
          <strong>Overview</strong>
        </div>
      </div>

      <div className="topbar-right">

        {/* SEARCH SECTION */}
        <div
          style={{
            position: "relative",
            display: "flex",
            alignItems: "center"
          }}
        >

          <div
            className="topbar-search"
            style={{
              position: "relative"
            }}
          >
            <Search size={18} />

            <input
              type="text"
              placeholder="Search tickets, users..."
              value={searchTerm}
              onChange={(event) => {
                setSearchTerm(event.target.value);
                setShowSearchResults(true);
              }}
              onFocus={() => setShowSearchResults(true)}
              onKeyDown={(event) => {
                if (event.key === "Escape") {
                  setShowSearchResults(false);
                }
              }}
            />

            {searchTerm && (
              <button
                type="button"
                onClick={() => {
                  setSearchTerm("");
                  setShowSearchResults(false);
                }}
                title="Clear search"
                style={{
                  border: "none",
                  background: "transparent",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  color: "#64748b",
                  padding: 2
                }}
              >
                <X size={15} />
              </button>
            )}

            {!searchTerm && (
              <span className="search-shortcut">⌘ K</span>
            )}
          </div>

          {/* SEARCH RESULTS DROPDOWN */}
          {showSearchResults && searchTerm.trim() && (
            <div
              style={{
                position: "absolute",
                top: "calc(100% + 12px)",
                right: 0,
                width: "min(390px, 85vw)",
                maxHeight: "390px",
                overflowY: "auto",
                background: "#ffffff",
                border: "1px solid #e2e8f0",
                borderRadius: "12px",
                boxShadow: "0 12px 35px rgba(15, 23, 42, 0.15)",
                zIndex: 1000,
                padding: "8px"
              }}
            >

              <div
                style={{
                  padding: "10px 12px",
                  fontSize: "11px",
                  fontWeight: 700,
                  color: "#64748b",
                  textTransform: "uppercase",
                  letterSpacing: "0.7px"
                }}
              >
                Search Results
              </div>

              {searchLoading ? (
                <div
                  style={{
                    padding: "20px 12px",
                    textAlign: "center",
                    color: "#64748b",
                    fontSize: "13px"
                  }}
                >
                  Loading tickets...
                </div>
              ) : searchError ? (
                <div
                  style={{
                    padding: "15px 12px",
                    color: "#dc2626",
                    fontSize: "13px"
                  }}
                >
                  {searchError}
                </div>
              ) : filteredTickets.length > 0 ? (
                filteredTickets.map((ticket) => (
                  <button
                    key={ticket.ticketId}
                    type="button"
                    onClick={() => handleTicketClick(ticket.ticketId)}
                    style={{
                      width: "100%",
                      display: "flex",
                      alignItems: "flex-start",
                      gap: "11px",
                      padding: "12px",
                      border: "none",
                      borderRadius: "8px",
                      background: "transparent",
                      cursor: "pointer",
                      textAlign: "left"
                    }}
                    onMouseEnter={(event) => {
                      event.currentTarget.style.background = "#f1f5f9";
                    }}
                    onMouseLeave={(event) => {
                      event.currentTarget.style.background = "transparent";
                    }}
                  >
                    <div
                      style={{
                        width: "34px",
                        height: "34px",
                        minWidth: "34px",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        background: "#eaf2ff",
                        color: "#2563eb",
                        borderRadius: "8px"
                      }}
                    >
                      <Ticket size={17} />
                    </div>

                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div
                        style={{
                          fontSize: "13px",
                          fontWeight: 700,
                          color: "#1e293b"
                        }}
                      >
                        {ticket.ticketNumber}
                      </div>

                      <div
                        style={{
                          fontSize: "12px",
                          color: "#64748b",
                          marginTop: "4px",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap"
                        }}
                      >
                        {ticket.title || "Untitled ticket"}
                      </div>

                      <div
                        style={{
                          fontSize: "11px",
                          color: "#94a3b8",
                          marginTop: "5px"
                        }}
                      >
                        {ticket.status || "N/A"} · {ticket.priority || "N/A"}
                      </div>
                    </div>
                  </button>
                ))
              ) : (
                <div
                  style={{
                    padding: "22px 12px",
                    textAlign: "center",
                    color: "#64748b",
                    fontSize: "13px"
                  }}
                >
                  <Search
                    size={24}
                    style={{
                      marginBottom: "8px",
                      color: "#94a3b8"
                    }}
                  />

                  <div>No matching tickets found.</div>

                  <div
                    style={{
                      marginTop: "5px",
                      fontSize: "11px"
                    }}
                  >
                    Try another ticket number or title.
                  </div>
                </div>
              )}

            </div>
          )}

        </div>

        {/* HELP BUTTON */}
        <button
          className="topbar-icon-button"
          title="Help"
          type="button"
        >
          <CircleHelp size={20} />
        </button>

        {/* NOTIFICATION BUTTON AND DROPDOWN */}
        <div
          style={{
            position: "relative",
            display: "flex",
            alignItems: "center"
          }}
        >
          <button
            className="topbar-icon-button notification-button"
            title="Notifications"
            type="button"
            onClick={handleNotificationClick}
            aria-label={`Notifications${unreadCount > 0 ? `, ${unreadCount} unread` : ""}`}
            aria-expanded={showNotifications}
          >
            <Bell size={20} />

            {unreadCount > 0 && (
              <span
                style={{
                  position: "absolute",
                  top: "-5px",
                  right: "-6px",
                  minWidth: "18px",
                  height: "18px",
                  padding: "0 4px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  background: "#ef4444",
                  color: "#ffffff",
                  borderRadius: "20px",
                  fontSize: "10px",
                  fontWeight: 700,
                  border: "2px solid #ffffff"
                }}
              >
                {unreadCount > 99 ? "99+" : unreadCount}
              </span>
            )}
          </button>

          {/* NOTIFICATION DROPDOWN */}
          {showNotifications && (
            <div
              style={{
                position: "absolute",
                top: "calc(100% + 14px)",
                right: "-55px",
                width: "min(370px, 90vw)",
                maxHeight: "480px",
                overflowY: "auto",
                background: "#ffffff",
                border: "1px solid #e2e8f0",
                borderRadius: "14px",
                boxShadow: "0 15px 40px rgba(15, 23, 42, 0.16)",
                zIndex: 1100
              }}
            >

              {/* DROPDOWN HEADER */}
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: "16px",
                  borderBottom: "1px solid #e2e8f0"
                }}
              >
                <div>
                  <strong
                    style={{
                      display: "block",
                      color: "#1e293b",
                      fontSize: "15px"
                    }}
                  >
                    Notifications
                  </strong>

                  <span
                    style={{
                      display: "block",
                      marginTop: "4px",
                      color: "#64748b",
                      fontSize: "11px"
                    }}
                  >
                    {unreadCount} unread notification{unreadCount !== 1 ? "s" : ""}
                  </span>
                </div>

                <button
                  type="button"
                  title="Close notifications"
                  onClick={() => setShowNotifications(false)}
                  style={{
                    border: "none",
                    background: "transparent",
                    color: "#64748b",
                    cursor: "pointer",
                    display: "flex",
                    padding: "5px"
                  }}
                >
                  <X size={18} />
                </button>
              </div>

              {/* MARK ALL AS READ */}
              {unreadCount > 0 && (
                <div
                  style={{
                    padding: "10px 14px",
                    borderBottom: "1px solid #f1f5f9",
                    display: "flex",
                    justifyContent: "flex-end"
                  }}
                >
                  <button
                    type="button"
                    onClick={handleMarkAllAsRead}
                    disabled={notificationActionLoading}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "6px",
                      border: "none",
                      background: "transparent",
                      color: "#2563eb",
                      fontSize: "12px",
                      fontWeight: 600,
                      cursor: notificationActionLoading ? "wait" : "pointer",
                      opacity: notificationActionLoading ? 0.6 : 1
                    }}
                  >
                    <CheckCheck size={15} />
                    {notificationActionLoading ? "Updating..." : "Mark all as read"}
                  </button>
                </div>
              )}

              {/* NOTIFICATION ERROR */}
              {notificationError && (
                <div
                  style={{
                    padding: "12px 15px",
                    color: "#dc2626",
                    background: "#fef2f2",
                    fontSize: "12px"
                  }}
                >
                  {notificationError}
                </div>
              )}

              {/* LOADING */}
              {notificationLoading ? (
                <div
                  style={{
                    padding: "30px 15px",
                    textAlign: "center",
                    color: "#64748b",
                    fontSize: "13px"
                  }}
                >
                  Loading notifications...
                </div>
              ) : notifications.length > 0 ? (

                /* NOTIFICATION LIST */
                <div>
                  {notifications.map((notification) => (
                    <button
                      key={notification.notificationId}
                      type="button"
                      onClick={() => handleMarkAsRead(notification)}
                      style={{
                        width: "100%",
                        display: "flex",
                        alignItems: "flex-start",
                        gap: "11px",
                        padding: "14px",
                        border: "none",
                        borderBottom: "1px solid #f1f5f9",
                        background: notification.isRead ? "#ffffff" : "#eff6ff",
                        cursor: "pointer",
                        textAlign: "left"
                      }}
                      onMouseEnter={(event) => {
                        event.currentTarget.style.background = "#f1f5f9";
                      }}
                      onMouseLeave={(event) => {
                        event.currentTarget.style.background =
                          notification.isRead ? "#ffffff" : "#eff6ff";
                      }}
                    >
                      <div
                        style={{
                          width: "35px",
                          height: "35px",
                          minWidth: "35px",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          background: notification.isRead ? "#f1f5f9" : "#dbeafe",
                          color: "#2563eb",
                          borderRadius: "10px"
                        }}
                      >
                        <Ticket size={17} />
                      </div>

                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            gap: "8px"
                          }}
                        >
                          <strong
                            style={{
                              color: "#1e293b",
                              fontSize: "12px"
                            }}
                          >
                            {notification.title}
                          </strong>

                          {!notification.isRead && (
                            <span
                              style={{
                                width: "8px",
                                height: "8px",
                                minWidth: "8px",
                                borderRadius: "50%",
                                background: "#2563eb"
                              }}
                            />
                          )}
                        </div>

                        <div
                          style={{
                            marginTop: "5px",
                            color: "#2563eb",
                            fontSize: "11px",
                            fontWeight: 600
                          }}
                        >
                          {notification.ticketNumber || "Ticket notification"}
                        </div>

                        <div
                          style={{
                            marginTop: "5px",
                            color: "#64748b",
                            fontSize: "12px",
                            lineHeight: 1.5,
                            overflowWrap: "anywhere"
                          }}
                        >
                          {notification.message}
                        </div>

                        <div
                          style={{
                            marginTop: "7px",
                            color: "#94a3b8",
                            fontSize: "10px"
                          }}
                        >
                          {notification.createdAt
                            ? new Date(notification.createdAt).toLocaleString()
                            : ""}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>

              ) : (

                /* EMPTY STATE */
                <div
                  style={{
                    padding: "35px 15px",
                    textAlign: "center",
                    color: "#64748b"
                  }}
                >
                  <Bell
                    size={30}
                    style={{
                      color: "#94a3b8",
                      marginBottom: "10px"
                    }}
                  />

                  <div
                    style={{
                      color: "#334155",
                      fontSize: "13px",
                      fontWeight: 600
                    }}
                  >
                    No notifications
                  </div>

                  <div
                    style={{
                      marginTop: "5px",
                      fontSize: "11px"
                    }}
                  >
                    You're all caught up!
                  </div>
                </div>
              )}

            </div>
          )}
        </div>

        <div className="topbar-divider"></div>

        {/* PROFILE SECTION */}
        <div className="profile-menu-container">

          <button
            className="profile-button"
            type="button"
            onClick={() => {
              setShowProfileMenu(!showProfileMenu);
              setShowNotifications(false);
            }}
            aria-expanded={showProfileMenu}
          >
            <div className="profile-avatar">
              {avatarInitials}
            </div>

            <div className="profile-details">
              <strong>{email}</strong>
              <span>{formattedRole}</span>
            </div>

            <ChevronDown
              size={16}
              className={showProfileMenu ? "profile-chevron-open" : ""}
            />
          </button>

          {/* PROFILE DROPDOWN */}
          {showProfileMenu && (
            <div className="profile-dropdown">

              <div className="profile-dropdown-info">
                <div className="profile-dropdown-icon">
                  <User size={19} />
                </div>

                <div>
                  <strong>{email}</strong>
                  <span>{formattedRole}</span>
                </div>
              </div>

              <div className="profile-dropdown-divider"></div>

              <button
                type="button"
                className="logout-button"
                onClick={handleLogout}
              >
                <LogOut size={17} />
                <span>Logout</span>
              </button>

            </div>
          )}

        </div>

      </div>

    </header>
  );
}

export default Topbar;
