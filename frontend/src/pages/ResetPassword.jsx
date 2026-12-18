
import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import "./ResetPassword.css";

function ResetPassword() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    setMessage("");
    setError("");

    if (!token) {
      setError("Reset password token is missing. Please request a new link.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("New password and confirm password do not match.");
      return;
    }

    if (newPassword.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(
        "http://localhost:8080/api/auth/reset-password",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            token: token,
            newPassword: newPassword,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || data.error || "Unable to reset password."
        );
      }

      setSuccess(true);
      setMessage(
        data.message || "Password reset successfully. Please log in."
      );
      setNewPassword("");
      setConfirmPassword("");
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="reset-password-page">
      <div className="reset-password-card">
        <div className="reset-password-icon">
          <i className="fas fa-key"></i>
        </div>

        <h2>Reset Password</h2>

        <p className="reset-password-subtitle">
          Create a new password for your account.
        </p>

        {!token ? (
          <div className="reset-error">
            Reset password token is missing. Please request a new link.
          </div>
        ) : success ? (
          <>
            <div className="reset-success">{message}</div>

            <Link to="/login" className="reset-login-link">
              Go to Login
            </Link>
          </>
        ) : (
          <form onSubmit={handleSubmit}>
            <div className="reset-form-group">
              <label>New Password</label>
              <input
                type="password"
                placeholder="Enter new password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                minLength="8"
                maxLength="100"
                required
              />
            </div>

            <div className="reset-form-group">
              <label>Confirm New Password</label>
              <input
                type="password"
                placeholder="Confirm new password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                minLength="8"
                maxLength="100"
                required
              />
            </div>

            {error && <div className="reset-error">{error}</div>}

            <button type="submit" disabled={loading}>
              {loading ? "Resetting..." : "Reset Password"}
            </button>
          </form>
        )}

        {!success && (
          <div className="reset-back-link">
            <Link to="/login">Back to Login</Link>
          </div>
        )}
      </div>
    </div>
  );
}

export default ResetPassword;
