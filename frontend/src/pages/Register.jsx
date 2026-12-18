
import { useState } from "react";

import {
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
  Headset,
  CheckCircle
} from "lucide-react";

import RegistrationAnimation from "../components/RegistrationAnimation.jsx";

import "./Register.css";

function Register() {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);

  const [isLoading, setIsLoading] = useState(false);
  const [apiError, setApiError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const passwordRules = [
    {
      label: "At least 8 characters",
      valid: password.length >= 8
    },
    {
      label: "One uppercase letter (A-Z)",
      valid: /[A-Z]/.test(password)
    },
    {
      label: "One lowercase letter (a-z)",
      valid: /[a-z]/.test(password)
    },
    {
      label: "One number (0-9)",
      valid: /[0-9]/.test(password)
    },
    {
      label: "One special character (@, #, !)",
      valid: /[^A-Za-z0-9]/.test(password)
    }
  ];

  const strengthScore = passwordRules.filter(
    (rule) => rule.valid
  ).length;

  const strengthLabel =
    strengthScore <= 1
      ? "Weak"
      : strengthScore === 2
      ? "Fair"
      : strengthScore === 3
      ? "Good"
      : "Strong";

  const passwordsMatch =
    confirmPassword.length > 0 &&
    password === confirmPassword;

  const validateForm = () => {
    const newErrors = {};

    const trimmedName = fullName.trim();
    const trimmedEmail = email.trim();

    if (!trimmedName) {
      newErrors.fullName = "Full name is required.";
    } else if (trimmedName.length < 2) {
      newErrors.fullName = "Name must contain at least 2 characters.";
    } else if (trimmedName.length > 60) {
      newErrors.fullName = "Name cannot exceed 60 characters.";
    } else if (!/^[A-Za-z][A-Za-z .'-]*$/.test(trimmedName)) {
      newErrors.fullName = "Please enter a valid name.";
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

    if (!trimmedEmail) {
      newErrors.email = "Email address is required.";
    } else if (!emailPattern.test(trimmedEmail)) {
      newErrors.email = "Please enter a valid email address.";
    }

    if (!password) {
      newErrors.password = "Password is required.";
    } else if (strengthScore !== 5) {
      newErrors.password = "Please satisfy all password requirements.";
    }

    if (!confirmPassword) {
      newErrors.confirmPassword = "Please confirm your password.";
    } else if (password !== confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match.";
    }

    return newErrors;
  };

  const getBackendErrorMessage = (data, fallbackMessage) => {
    if (!data) {
      return fallbackMessage;
    }

    if (typeof data === "string") {
      return data;
    }

    if (data.message) {
      return data.message;
    }

    if (data.detail) {
      return data.detail;
    }

    if (data.errors && typeof data.errors === "object") {
      return Object.values(data.errors).join(" ");
    }

    return fallbackMessage;
  };

  const handleRegister = async (event) => {
    event.preventDefault();

    setSubmitted(true);
    setApiError("");
    setSuccessMessage("");

    const validationErrors = validateForm();

    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    setIsLoading(true);

    try {
      const registrationData = {
        fullName: fullName.trim(),
        email: email.trim(),
        password: password
      };

      const response = await fetch("http://localhost:8080/api/users", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(registrationData)
      });

      const responseText = await response.text();

      let responseData = null;

      if (responseText) {
        try {
          responseData = JSON.parse(responseText);
        } catch {
          responseData = responseText;
        }
      }

      if (!response.ok) {
        throw new Error(
          getBackendErrorMessage(
            responseData,
            `Registration failed. Server returned ${response.status}.`
          )
        );
      }

      setSuccessMessage(
        `Your registration was successful, ${
          responseData?.fullName || fullName.trim()
        }! Your account is now PENDING Admin approval. You will be able to log in after the Admin approves your account.`
      );

      setFullName("");
      setEmail("");
      setPassword("");
      setConfirmPassword("");
      setErrors({});
      setSubmitted(false);

    } catch (error) {
      console.error("Registration error:", error);

      if (error instanceof TypeError) {
        setApiError(
          "Unable to connect to the server. Please check that the Spring Boot backend is running and CORS is configured correctly."
        );
      } else {
        setApiError(
          error.message || "Registration failed. Please try again."
        );
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleFieldChange = (field, value, setter) => {
    setter(value);

    setApiError("");
    setSuccessMessage("");

    if (submitted) {
      setErrors((previousErrors) => ({
        ...previousErrors,
        [field]: ""
      }));
    }
  };

  return (
    <div className="login-page">

      {/* LEFT BRANDING SECTION */}
      <section className="login-brand-section">

        <RegistrationAnimation />

        <div className="login-brand-content">

          <div className="login-brand">
            <div className="login-brand-icon">
              <Headset size={27} />
            </div>
            <h2>HelpDesk</h2>
          </div>

          <div className="login-welcome">

            <span className="login-tagline">
              JOIN OUR WORKSPACE
            </span>

            <h1>
              Better support
              <span> starts here.</span>
            </h1>

            <p>
              Create your account and connect with your IT
              support team through one secure workspace.
            </p>

            <div className="login-highlight">
              <div className="highlight-icon">
                <ShieldCheck size={22} />
              </div>

              <div>
                <strong>Your support journey begins here</strong>
                <p>Simple. Secure. Connected.</p>
              </div>
            </div>

          </div>

          <div className="login-footer">
            © 2026 HelpDesk Portal. All rights reserved.
          </div>

        </div>

      </section>

      {/* RIGHT REGISTRATION SECTION */}
      <section className="login-form-section">

        <div className="register-form-container">

          {successMessage ? (

            /* REGISTRATION SUCCESS SCREEN */
            <div className="registration-success-screen">

              <div className="registration-success-icon">
                <CheckCircle size={48} />
              </div>

              <span className="login-welcome-label">
                REGISTRATION COMPLETED
              </span>

              <h1>Account Created Successfully!</h1>

              <p className="registration-success-description">
                {successMessage}
              </p>

              <div className="registration-approval-info">
                <div className="registration-approval-icon">
                  <ShieldCheck size={25} />
                </div>

                <div>
                  <strong>Waiting for Admin Approval</strong>
                  <p>
                    Your account is currently pending review.
                    Please wait until the Admin approves your registration.
                  </p>
                </div>
              </div>

              <div className="registration-success-steps">
                <div>
                  <span className="success-step-number">1</span>
                  <p>Registration submitted successfully</p>
                </div>

                <div>
                  <span className="success-step-number pending">2</span>
                  <p>Admin reviews and approves your account</p>
                </div>

                <div>
                  <span className="success-step-number upcoming">3</span>
                  <p>Sign in to your HelpDesk account</p>
                </div>
              </div>

              <button
                type="button"
                className="login-submit-button registration-login-button"
                onClick={() => {
                  window.location.href = "/login";
                }}
              >
                Go to Login
                <ArrowRight size={18} />
              </button>

              <p className="registration-wait-note">
                You can go to the login page whenever you are ready.
                Login will be available after Admin approval.
              </p>

            </div>

          ) : (

            <>
              <div className="login-heading">

                <div className="login-small-logo">
                  <Headset size={29} />
                </div>

                <span className="login-welcome-label">
                  GET STARTED
                </span>

                <h1>Create your account</h1>

                <p>
                  Fill in your details to join the HelpDesk workspace.
                </p>

              </div>

              <form
                className="login-form register-form"
                onSubmit={handleRegister}
                noValidate
              >

                {/* FULL NAME */}
                <div className="form-group">
                  <label>Full name</label>

                  <div className="login-input-wrapper">
                    <User size={19} />

                    <input
                      type="text"
                      placeholder="Enter your full name"
                      value={fullName}
                      onChange={(event) =>
                        handleFieldChange(
                          "fullName",
                          event.target.value,
                          setFullName
                        )
                      }
                      aria-invalid={Boolean(errors.fullName)}
                      required
                    />
                  </div>

                  {errors.fullName && (
                    <p className="form-error-message">
                      {errors.fullName}
                    </p>
                  )}
                </div>

                {/* EMAIL */}
                <div className="form-group">
                  <label>Email address</label>

                  <div className="login-input-wrapper">
                    <Mail size={19} />

                    <input
                      type="email"
                      placeholder="you@example.com"
                      value={email}
                      onChange={(event) =>
                        handleFieldChange(
                          "email",
                          event.target.value,
                          setEmail
                        )
                      }
                      aria-invalid={Boolean(errors.email)}
                      required
                    />
                  </div>

                  {errors.email && (
                    <p className="form-error-message">
                      {errors.email}
                    </p>
                  )}
                </div>

                {/* PASSWORD */}
                <div className="form-group">
                  <label>Password</label>

                  <div className="login-input-wrapper">
                    <Lock size={19} />

                    <input
                      type={showPassword ? "text" : "password"}
                      placeholder="Create a password"
                      value={password}
                      onChange={(event) => {
                        handleFieldChange(
                          "password",
                          event.target.value,
                          setPassword
                        );

                        if (submitted) {
                          setErrors((previousErrors) => ({
                            ...previousErrors,
                            confirmPassword: ""
                          }));
                        }
                      }}
                      aria-invalid={Boolean(errors.password)}
                      required
                    />

                    <button
                      type="button"
                      className="password-toggle"
                      onClick={() => setShowPassword(!showPassword)}
                      aria-label="Toggle password visibility"
                    >
                      {showPassword
                        ? <EyeOff size={19} />
                        : <Eye size={19} />
                      }
                    </button>
                  </div>

                  {errors.password && (
                    <p className="form-error-message">
                      {errors.password}
                    </p>
                  )}

                  {/* PASSWORD STRENGTH */}
                  {password.length > 0 && (
                    <div className="password-strength-container">

                      <div className="password-strength-heading">
                        <span>Password strength</span>

                        <strong className={`strength-label strength-${strengthLabel.toLowerCase()}`}>
                          {strengthLabel}
                        </strong>
                      </div>

                      <div className="password-strength-bars">
                        {[1, 2, 3, 4, 5].map((bar) => (
                          <span
                            key={bar}
                            className={
                              bar <= strengthScore
                                ? `strength-bar strength-bar-${strengthLabel.toLowerCase()}`
                                : "strength-bar"
                            }
                          />
                        ))}
                      </div>

                      <div className="password-rules">
                        {passwordRules.map((rule) => (
                          <div
                            key={rule.label}
                            className={
                              rule.valid
                                ? "password-rule valid"
                                : "password-rule"
                            }
                          >
                            <span>{rule.valid ? "✓" : "○"}</span>
                            {rule.label}
                          </div>
                        ))}
                      </div>

                    </div>
                  )}
                </div>

                {/* CONFIRM PASSWORD */}
                <div className="form-group">
                  <label>Confirm password</label>

                  <div className="login-input-wrapper">
                    <Lock size={19} />

                    <input
                      type={showConfirmPassword ? "text" : "password"}
                      placeholder="Confirm your password"
                      value={confirmPassword}
                      onChange={(event) =>
                        handleFieldChange(
                          "confirmPassword",
                          event.target.value,
                          setConfirmPassword
                        )
                      }
                      aria-invalid={Boolean(errors.confirmPassword)}
                      required
                    />

                    <button
                      type="button"
                      className="password-toggle"
                      onClick={() =>
                        setShowConfirmPassword(!showConfirmPassword)
                      }
                      aria-label="Toggle confirm password visibility"
                    >
                      {showConfirmPassword
                        ? <EyeOff size={19} />
                        : <Eye size={19} />
                      }
                    </button>
                  </div>

                  {errors.confirmPassword ? (
                    <p className="form-error-message">
                      {errors.confirmPassword}
                    </p>
                  ) : confirmPassword.length > 0 && (
                    <div
                      className={
                        passwordsMatch
                          ? "password-match-message valid"
                          : "password-match-message invalid"
                      }
                    >
                      <span>
                        {passwordsMatch ? "✓" : "✕"}
                      </span>

                      {passwordsMatch
                        ? "Passwords match"
                        : "Passwords do not match"}
                    </div>
                  )}

                </div>

                {/* API ERROR */}
                {apiError && (
                  <div className="registration-api-message error">
                    {apiError}
                  </div>
                )}

                {/* SUBMIT BUTTON */}
                <button
                  type="submit"
                  className="login-submit-button"
                  disabled={isLoading}
                >
                  {isLoading
                    ? "Submitting Registration..."
                    : "Create Account"}

                  {!isLoading && <ArrowRight size={18} />}
                </button>

              </form>

              <div className="login-register-link">
                Already have an account?
                <a href="/login"> Sign in</a>
              </div>

              <div className="login-security-note">
                <ShieldCheck size={16} />
                Your information is protected
              </div>
            </>
          )}

        </div>

      </section>

    </div>
  );
}

export default Register;
