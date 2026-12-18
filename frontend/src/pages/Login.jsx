
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
  Headset
} from "lucide-react";

import NetworkAnimation from "../components/NetworkAnimation.jsx";

import "./Login.css";

function Login() {
  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [isLoading, setIsLoading] = useState(false);
  const [apiError, setApiError] = useState("");

  const [mousePosition, setMousePosition] = useState({
    x: 0,
    y: 0,
  });

  const handleMouseMove = (event) => {
    const rect = event.currentTarget.getBoundingClientRect();

    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;

    setMousePosition({
      x: (x - 0.5) * 2,
      y: (y - 0.5) * 2,
    });
  };

  const handleMouseLeave = () => {
    setMousePosition({ x: 0, y: 0 });
  };

  // LOGIN API INTEGRATION
  const handleLogin = async (event) => {
    event.preventDefault();

    setApiError("");

    const trimmedEmail = email.trim();

    if (!trimmedEmail || !password) {
      setApiError("Please enter your email and password.");
      return;
    }

    try {
      setIsLoading(true);

      const response = await fetch(
        "http://localhost:8080/api/auth/login",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email: trimmedEmail,
            password: password,
          }),
        }
      );

      const responseText = await response.text();

      let responseData = {};

      try {
        responseData = responseText
          ? JSON.parse(responseText)
          : {};
      } catch {
        throw new Error("Invalid response received from server.");
      }

      if (!response.ok) {
        const serverMessage =
          responseData.message ||
          responseData.detail ||
          responseData.error ||
          "";

        const normalizedMessage = serverMessage.toLowerCase();

        if (
          normalizedMessage.includes("approval") ||
          normalizedMessage.includes("pending")
        ) {
          throw new Error(
            "Your account is waiting for Admin approval. Please try again after your account has been approved."
          );
        }

        if (normalizedMessage.includes("rejected")) {
          throw new Error(
            "Your registration has been rejected. Please contact IT support for assistance."
          );
        }

        if (
          normalizedMessage.includes("disabled") ||
          normalizedMessage.includes("inactive")
        ) {
          throw new Error(
            "Your account is inactive. Please contact the administrator."
          );
        }

        if (response.status === 401) {
          throw new Error(
            "Invalid email or password, or your account may not yet be approved. Please check your credentials or contact the administrator."
          );
        }

        if (response.status === 403) {
          throw new Error(
            "You do not have permission to sign in. Please contact the administrator."
          );
        }

        throw new Error(
          serverMessage ||
          "Login failed. Please try again."
        );
      }

      if (!responseData.token) {
        throw new Error(
          "Login response did not contain an authentication token."
        );
      }

      // Save authentication information
      localStorage.setItem("token", responseData.token);

      localStorage.setItem(
        "tokenType",
        responseData.tokenType || "Bearer"
      );

      localStorage.setItem(
        "userEmail",
        responseData.email || trimmedEmail
      );

      localStorage.setItem(
        "userRole",
        responseData.role || ""
      );

      // Redirect after successful login
      navigate("/");

    } catch (error) {
      console.error("Login error:", error);

      if (error instanceof TypeError) {
        setApiError(
          "Unable to connect to the server. Please check that the backend is running and CORS is configured."
        );
      } else {
        setApiError(
          error.message || "Login failed. Please try again."
        );
      }

    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="login-page">

      {/* LEFT BRANDING SECTION */}
      <section
        className="login-brand-section"
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
      >

        <NetworkAnimation mousePosition={mousePosition} />

        <div className="login-brand-content">

          <div className="login-brand">
            <div className="login-brand-icon">
              <Headset size={27} />
            </div>
            <h2>HelpDesk</h2>
          </div>

          <div className="login-welcome">

            <span className="login-tagline">
              ENTERPRISE IT SUPPORT
            </span>

            <h1>
              Support that feels
              <span> effortless.</span>
            </h1>

            <p>
              One workspace. Every issue. Better experiences.
              Connect with your IT support team and keep
              your business moving.
            </p>

            <div className="login-highlight">
              <div className="highlight-icon">
                <ShieldCheck size={22} />
              </div>

              <div>
                <strong>Everything under control</strong>
                <p>Smart support. Secure collaboration.</p>
              </div>
            </div>

          </div>

          <div className="login-footer">
            © 2026 HelpDesk Portal. All rights reserved.
          </div>

        </div>

      </section>

      {/* RIGHT LOGIN SECTION */}
      <section className="login-form-section">

        <div className="login-form-container">

          <div className="login-heading">

            <div className="login-small-logo">
              <Headset size={29} />
            </div>

            <span className="login-welcome-label">
              WELCOME BACK
            </span>

            <h1>Sign in to HelpDesk</h1>

            <p>
              Enter your credentials to access your workspace.
            </p>

          </div>

          <form
            className="login-form"
            onSubmit={handleLogin}
          >

            <div className="form-group">
              <label>Email address</label>

              <div className="login-input-wrapper">
                <Mail size={19} />

                <input
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  required
                  disabled={isLoading}
                />
              </div>
            </div>

            <div className="form-group">
              <label>Password</label>

              <div className="login-input-wrapper">
                <Lock size={19} />

                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  required
                  disabled={isLoading}
                />

                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label="Toggle password visibility"
                  disabled={isLoading}
                >
                  {showPassword
                    ? <EyeOff size={19} />
                    : <Eye size={19} />
                  }
                </button>
              </div>
            </div>

            {apiError && (
              <div
                className="login-api-message error"
                role="alert"
              >
                {apiError}
              </div>
            )}

            <div className="login-options">

              <label className="remember-me">
                <input type="checkbox" />
                Remember me
              </label>

              <Link to="/forgot-password">
                Forgot password?
              </Link>

            </div>

            <button
              type="submit"
              className="login-submit-button"
              disabled={isLoading}
            >
              {isLoading ? "Signing In..." : "Sign In"}

              {!isLoading && <ArrowRight size={18} />}
            </button>

          </form>

          <div className="login-register-link">
            Don't have an account?
            <Link to="/register"> Create account</Link>
          </div>

          <div className="login-security-note">
            <ShieldCheck size={16} />
            Secure access to your workspace
          </div>

        </div>

      </section>

    </div>
  );
}

export default Login;
