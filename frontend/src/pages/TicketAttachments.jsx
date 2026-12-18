
import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import {
  Paperclip,
  Upload,
  Download,
  FileText,
  RefreshCw,
  AlertCircle,
  CheckCircle,
  File
} from "lucide-react";

import "./TicketAttachments.css";

const API_URL = "http://localhost:8080/api";

const MAX_FILE_SIZE = 10 * 1024 * 1024;

const ALLOWED_EXTENSIONS = [
  "pdf",
  "png",
  "jpg",
  "jpeg",
  "gif",
  "txt",
  "csv",
  "doc",
  "docx",
  "xls",
  "xlsx",
  "ppt",
  "pptx",
  "zip"
];

function TicketAttachments() {
  const { id } = useParams();
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [attachments, setAttachments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [downloadingId, setDownloadingId] = useState(null);

  const [selectedFile, setSelectedFile] = useState(null);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const getAuthHeaders = () => {
    const token = localStorage.getItem("token");
    const tokenType = localStorage.getItem("tokenType") || "Bearer";

    return {
      Authorization: `${tokenType} ${token}`
    };
  };

  const handleUnauthorized = () => {
    localStorage.clear();
    navigate("/login");
  };

  const getErrorMessage = async (response) => {
    try {
      const data = await response.json();

      return (
        data.message ||
        data.detail ||
        data.error ||
        "Something went wrong. Please try again."
      );
    } catch {
      return "Something went wrong. Please try again.";
    }
  };

  // Format file size
  const formatFileSize = (bytes) => {
    if (bytes === null || bytes === undefined) {
      return "Size unavailable";
    }

    const size = Number(bytes);

    if (!Number.isFinite(size)) {
      return "Size unavailable";
    }

    if (size < 1024) {
      return `${size} Bytes`;
    }

    if (size < 1024 * 1024) {
      return `${(size / 1024).toFixed(2)} KB`;
    }

    return `${(size / (1024 * 1024)).toFixed(2)} MB`;
  };

  // Format uploaded date
  const formatDate = (date) => {
    if (!date) {
      return "Date unavailable";
    }

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Date unavailable";
    }

    return parsedDate.toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
  };

  // Fetch attachments
  const fetchAttachments = async () => {
    setLoading(true);
    setError("");

    try {
      const token = localStorage.getItem("token");

      if (!token) {
        navigate("/login");
        return;
      }

      const response = await fetch(
        `${API_URL}/attachments/ticket/${id}`,
        {
          method: "GET",
          headers: getAuthHeaders()
        }
      );

      if (response.status === 401) {
        handleUnauthorized();
        return;
      }

      if (!response.ok) {
        throw new Error(await getErrorMessage(response));
      }

      const data = await response.json();

      setAttachments(Array.isArray(data) ? data : []);

    } catch (err) {
      setError(
        err.message || "Unable to load attachments."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAttachments();
  }, [id]);

  // Validate selected file
  const handleFileSelection = (event) => {
    const file = event.target.files?.[0];

    setError("");
    setSuccess("");
    setSelectedFile(null);

    if (!file) {
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      setError("File size must not exceed 10 MB.");
      event.target.value = "";
      return;
    }

    const extension = file.name
      .split(".")
      .pop()
      .toLowerCase();

    if (!ALLOWED_EXTENSIONS.includes(extension)) {
      setError(
        "This file type is not allowed. Please select a supported file."
      );
      event.target.value = "";
      return;
    }

    setSelectedFile(file);
  };

  // Upload attachment
  const handleUpload = async () => {
    if (!selectedFile) {
      setError("Please select a file first.");
      return;
    }

    setUploading(true);
    setError("");
    setSuccess("");

    try {
      const token = localStorage.getItem("token");

      if (!token) {
        navigate("/login");
        return;
      }

      const formData = new FormData();
      formData.append("file", selectedFile);

      const response = await fetch(
        `${API_URL}/attachments/ticket/${id}`,
        {
          method: "POST",
          headers: getAuthHeaders(),
          body: formData
        }
      );

      if (response.status === 401) {
        handleUnauthorized();
        return;
      }

      if (!response.ok) {
        throw new Error(await getErrorMessage(response));
      }

      setSelectedFile(null);

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }

      setSuccess("File uploaded successfully.");

      await fetchAttachments();

    } catch (err) {
      setError(
        err.message || "Unable to upload file."
      );
    } finally {
      setUploading(false);
    }
  };

  // Download attachment
  const handleDownload = async (attachment) => {
    setDownloadingId(attachment.attachmentId);
    setError("");
    setSuccess("");

    try {
      const token = localStorage.getItem("token");

      if (!token) {
        navigate("/login");
        return;
      }

      const response = await fetch(
        `${API_URL}/attachments/${attachment.attachmentId}/download`,
        {
          method: "GET",
          headers: getAuthHeaders()
        }
      );

      if (response.status === 401) {
        handleUnauthorized();
        return;
      }

      if (!response.ok) {
        throw new Error(await getErrorMessage(response));
      }

      const blob = await response.blob();
      const downloadUrl = window.URL.createObjectURL(blob);

      const link = document.createElement("a");

      link.href = downloadUrl;
      link.download = attachment.fileName || "attachment";
      document.body.appendChild(link);
      link.click();
      link.remove();

      window.setTimeout(() => {
        window.URL.revokeObjectURL(downloadUrl);
      }, 1000);

    } catch (err) {
      setError(
        err.message || "Unable to download attachment."
      );
    } finally {
      setDownloadingId(null);
    }
  };

  return (
    <section className="ticket-details-card ticket-attachments-card">

      <div className="ticket-attachments-header">

        <div className="ticket-section-heading">
          <Paperclip size={19} />
          <h2>File Attachments ({attachments.length})</h2>
        </div>

        <button
          type="button"
          className="ticket-attachments-refresh"
          onClick={fetchAttachments}
          disabled={loading}
        >
          <RefreshCw
            size={15}
            className={loading ? "ticket-attachments-spinner" : ""}
          />
          {loading ? "Refreshing..." : "Refresh"}
        </button>

      </div>

      <p className="ticket-attachments-description">
        Upload and download documents related to this support ticket.
      </p>

      {/* Upload Section */}

      <div className="ticket-attachment-upload">

        <div className="ticket-attachment-upload-heading">
          <Upload size={19} />
          <h3>Upload a File</h3>
        </div>

        <div className="ticket-attachment-upload-controls">

          <input
            ref={fileInputRef}
            type="file"
            onChange={handleFileSelection}
            disabled={uploading}
            accept=".pdf,.png,.jpg,.jpeg,.gif,.txt,.csv,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.zip"
          />

          <button
            type="button"
            onClick={handleUpload}
            disabled={!selectedFile || uploading}
          >
            {uploading ? (
              <RefreshCw
                size={16}
                className="ticket-attachments-spinner"
              />
            ) : (
              <Upload size={16} />
            )}

            {uploading ? "Uploading..." : "Upload File"}
          </button>

        </div>

        {selectedFile && (
          <div className="ticket-attachment-selected">
            <FileText size={18} />

            <div>
              <strong>{selectedFile.name}</strong>
              <span>{formatFileSize(selectedFile.size)}</span>
            </div>
          </div>
        )}

        <p className="ticket-attachment-help">
          Maximum file size: 10 MB. Supported formats: PDF, images,
          text, CSV, Word, Excel, PowerPoint and ZIP.
        </p>

      </div>

      {/* Success Message */}

      {success && (
        <div className="ticket-attachment-success">
          <CheckCircle size={17} />
          {success}
        </div>
      )}

      {/* Error Message */}

      {error && (
        <div className="ticket-attachment-error">
          <AlertCircle size={17} />
          {error}
        </div>
      )}

      {/* Attachment List */}

      <div className="ticket-attachment-list-section">

        <div className="ticket-attachment-list-heading">
          <h3>Uploaded Files</h3>
          <span>{attachments.length} files</span>
        </div>

        {loading ? (
          <div className="ticket-attachment-message">
            <RefreshCw
              size={21}
              className="ticket-attachments-spinner"
            />
            Loading attachments...
          </div>
        ) : attachments.length === 0 ? (
          <div className="ticket-attachment-empty">
            <File size={34} />
            <h3>No attachments yet</h3>
            <p>Uploaded files will appear here.</p>
          </div>
        ) : (
          <div className="ticket-attachment-list">

            {attachments.map((attachment) => (
              <div
                className="ticket-attachment-item"
                key={attachment.attachmentId}
              >

                <div className="ticket-attachment-file-icon">
                  <FileText size={23} />
                </div>

                <div className="ticket-attachment-file-info">

                  <strong title={attachment.fileName}>
                    {attachment.fileName}
                  </strong>

                  <div className="ticket-attachment-file-meta">
                    <span>
                      {formatFileSize(attachment.fileSize)}
                    </span>

                    <span>
                      Uploaded by {attachment.uploadedByName || "Unknown User"}
                    </span>

                    <span>
                      {formatDate(attachment.uploadedAt)}
                    </span>
                  </div>

                </div>

                <button
                  type="button"
                  className="ticket-attachment-download"
                  onClick={() => handleDownload(attachment)}
                  disabled={
                    downloadingId === attachment.attachmentId
                  }
                >
                  {downloadingId === attachment.attachmentId ? (
                    <RefreshCw
                      size={16}
                      className="ticket-attachments-spinner"
                    />
                  ) : (
                    <Download size={16} />
                  )}

                  {downloadingId === attachment.attachmentId
                    ? "Downloading..."
                    : "Download"}
                </button>

              </div>
            ))}

          </div>
        )}

      </div>

    </section>
  );
}

export default TicketAttachments;
