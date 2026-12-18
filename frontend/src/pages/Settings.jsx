
import React from "react";
import "./Settings.css";

function Settings() {
  const userEmail = localStorage.getItem("userEmail") || "Not available";
  const userRole = localStorage.getItem("userRole") || "Not available";

  return (
    <div className="settings-page">
      <div className="settings-header">
        <div>
          <h1>Settings</h1>
          <p>Manage your account and application preferences.</p>
        </div>
      </div>

      <div className="settings-section">
        <h2>Account Information</h2>
        <p>View your current account details.</p>

        <div className="settings-info-grid">
          <div className="settings-info-card">
            <span>Email Address</span>
            <strong>{userEmail}</strong>
          </div>

          <div className="settings-info-card">
            <span>Account Role</span>
            <strong>{userRole.replace(/^ROLE_/i, "")}</strong>
          </div>
        </div>
      </div>

      <div className="settings-section">
        <h2>Application Information</h2>
        <p>Enterprise IT Service Desk Management System</p>

        <div className="settings-info-card">
          <span>Application</span>
          <strong>HelpDesk – Enterprise Support</strong>
        </div>

        <div className="settings-info-card">
          <span>Version</span>
          <strong>1.0.0</strong>
        </div>
      </div>
    </div>
  );
}

export default Settings;
