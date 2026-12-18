
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { ArrowLeft, Send, Ticket, CheckCircle, AlertCircle } from "lucide-react";

import "./CreateTicket.css";

function CreateTicket() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    priority: "MEDIUM",
    categoryId: "1"
  });

  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const categories = [
    { id: 1, name: "HARDWARE" },
    { id: 2, name: "SOFTWARE" },
    { id: 3, name: "NETWORK" },
    { id: 4, name: "EMAIL" },
    { id: 5, name: "SECURITY" },
    { id: 6, name: "OTHER" }
  ];

  const priorities = ["LOW", "MEDIUM", "HIGH", "CRITICAL"];

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);
    setErrorMessage("");
    setSuccessMessage("");

    try {
      const token = localStorage.getItem("token");
      const tokenType = localStorage.getItem("tokenType") || "Bearer";

      if (!token) {
        setErrorMessage("Your session has expired. Please login again.");
        setLoading(false);
        return;
      }

      const requestBody = {
        title: formData.title.trim(),
        description: formData.description.trim(),
        priority: formData.priority,
        status: "OPEN",
        category: {
          categoryId: Number(formData.categoryId)
        }
      };

      const response = await fetch("http://localhost:8080/api/tickets", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `${tokenType} ${token}`
        },
        body: JSON.stringify(requestBody)
      });

      const responseText = await response.text();

      let responseData = {};

      try {
        responseData = responseText ? JSON.parse(responseText) : {};
      } catch {
        responseData = { message: responseText };
      }

      if (!response.ok) {
        throw new Error(
          responseData.message ||
          responseData.error ||
          "Unable to create ticket. Please try again."
        );
      }

      setSuccessMessage(
        `Ticket created successfully! ${
          responseData.ticketNumber
            ? `Ticket Number: ${responseData.ticketNumber}`
            : ""
        }`
      );

      setFormData({
        title: "",
        description: "",
        priority: "MEDIUM",
        categoryId: "1"
      });

    } catch (error) {
      setErrorMessage(error.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="create-ticket-page">

      <div className="create-ticket-header">

        <div>
          <Link to="/" className="back-dashboard-link">
            <ArrowLeft size={17} />
            Back to Dashboard
          </Link>

          <h1>Create New Ticket</h1>

          <p>
            Submit your IT issue and our support team will assist you.
          </p>
        </div>

        <div className="create-ticket-icon">
          <Ticket size={30} />
        </div>

      </div>

      <div className="create-ticket-card">

        <div className="create-ticket-card-heading">
          <h2>Ticket Information</h2>
          <p>Provide the details of the issue you are facing.</p>
        </div>

        {successMessage && (
          <div className="ticket-alert ticket-success">
            <CheckCircle size={19} />
            <span>{successMessage}</span>
          </div>
        )}

        {errorMessage && (
          <div className="ticket-alert ticket-error">
            <AlertCircle size={19} />
            <span>{errorMessage}</span>
          </div>
        )}

        <form onSubmit={handleSubmit}>

          <div className="ticket-form-group">
            <label htmlFor="title">Ticket Title *</label>

            <input
              type="text"
              id="title"
              name="title"
              placeholder="Example: Laptop is not starting"
              value={formData.title}
              onChange={handleChange}
              maxLength={150}
              required
            />
          </div>

          <div className="ticket-form-group">
            <label htmlFor="description">Issue Description *</label>

            <textarea
              id="description"
              name="description"
              placeholder="Describe your issue in detail..."
              value={formData.description}
              onChange={handleChange}
              rows={6}
              required
            />
          </div>

          <div className="ticket-form-row">

            <div className="ticket-form-group">
              <label htmlFor="categoryId">Category *</label>

              <select
                id="categoryId"
                name="categoryId"
                value={formData.categoryId}
                onChange={handleChange}
                required
              >
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="ticket-form-group">
              <label htmlFor="priority">Priority *</label>

              <select
                id="priority"
                name="priority"
                value={formData.priority}
                onChange={handleChange}
                required
              >
                {priorities.map((priority) => (
                  <option key={priority} value={priority}>
                    {priority}
                  </option>
                ))}
              </select>
            </div>

          </div>

          <div className="ticket-form-note">
            <AlertCircle size={17} />
            <span>
              Your ticket will initially be created with OPEN status.
              The support team will review it.
            </span>
          </div>

          <div className="ticket-form-actions">

            <button
              type="button"
              className="ticket-cancel-btn"
              onClick={() => navigate("/")}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="ticket-submit-btn"
              disabled={loading}
            >
              {loading ? (
                "Submitting..."
              ) : (
                <>
                  <Send size={17} />
                  Submit Ticket
                </>
              )}
            </button>

          </div>

        </form>

      </div>

    </div>
  );
}

export default CreateTicket;
