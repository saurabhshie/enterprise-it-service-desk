
import { useState } from "react";
import { Link } from "react-router-dom";
import "./ForgotPassword.css";

function ForgotPassword() {

  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    setMessage("");
    setError("");
    setLoading(true);

    try {
      const response = await fetch(
        "http://localhost:8080/api/auth/forgot-password",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({ email })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to process your request."
        );
      }

      setMessage(
        data.message ||
        "If an account exists with that email, a password reset link has been sent."
      );

    } catch (err) {

      setError(
        err.message || "Something went wrong. Please try again."
      );

    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="forgot-password-page">

      <div className="forgot-password-card">

        <div className="forgot-icon">
          <i className="fas fa-lock"></i>
        </div>

        <h2>Forgot Password?</h2>

        <p className="forgot-description">
          Don't worry! Enter your registered email address
          and we'll send you a link to reset your password.
        </p>

        {message && (
          <div className="forgot-success">
            {message}
          </div>
        )}

        {error && (
          <div className="forgot-error">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>

          <div className="forgot-input-group">

            <label htmlFor="forgot-email">
              Email Address
            </label>

            <input
              id="forgot-email"
              type="email"
              placeholder="Enter your registered email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

          </div>

          <button
            type="submit"
            className="forgot-submit-btn"
            disabled={loading}
          >
            {loading
              ? "Sending Reset Link..."
              : "Send Reset Link"}
          </button>

        </form>

        <Link to="/login" className="forgot-back-link">
          <i className="fas fa-arrow-left"></i>
          Back to Login
        </Link>

      </div>

    </div>
  );
}

export default ForgotPassword;
