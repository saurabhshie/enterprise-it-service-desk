
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate
} from "react-router-dom";

import MainLayout from "./components/MainLayout.jsx";

import Dashboard from "./pages/Dashboard.jsx";
import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import ForgotPassword from "./pages/ForgotPassword.jsx";
import ResetPassword from "./pages/ResetPassword.jsx";

import CreateTicket from "./pages/CreateTicket.jsx";
import MyTickets from "./pages/MyTickets.jsx";
import AllTickets from "./pages/AllTickets.jsx";
import TicketDetails from "./pages/TicketDetails.jsx";
import Agents from "./pages/Agents.jsx";
import Reports from "./pages/Reports.jsx";
import Settings from "./pages/Settings.jsx";
import UserApprovals from "./pages/UserApprovals.jsx";

import "./App.css";

// ROUTE PROTECTION
function ProtectedRoute({ children, allowedRoles }) {
  const token = localStorage.getItem("token");

  const userRole = (
    localStorage.getItem("userRole") || ""
  ).toUpperCase();

  // User is not logged in
  if (!token) {
    return <Navigate to="/login" replace />;
  }

  // User does not have permission
  if (
    allowedRoles &&
    !allowedRoles.includes(userRole)
  ) {
    return <Navigate to="/" replace />;
  }

  return (
    <MainLayout>
      {children}
    </MainLayout>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* PUBLIC ROUTES */}
        <Route path="/login" element={<Login />} />

        <Route path="/register" element={<Register />} />

        {/* FORGOT PASSWORD */}
        <Route
          path="/forgot-password"
          element={<ForgotPassword />}
        />

        {/* RESET PASSWORD */}
        <Route
          path="/reset-password"
          element={<ResetPassword />}
        />

        {/* DASHBOARD - ALL ROLES */}
        <Route
          path="/"
          element={
            <ProtectedRoute
              allowedRoles={["ADMIN", "AGENT", "REQUESTER"]}
            >
              <Dashboard />
            </ProtectedRoute>
          }
        />

        {/* CREATE TICKET - ALL ROLES */}
        <Route
          path="/create-ticket"
          element={
            <ProtectedRoute
              allowedRoles={["ADMIN", "AGENT", "REQUESTER"]}
            >
              <CreateTicket />
            </ProtectedRoute>
          }
        />

        {/* MY TICKETS - ALL ROLES */}
        <Route
          path="/my-tickets"
          element={
            <ProtectedRoute
              allowedRoles={["ADMIN", "AGENT", "REQUESTER"]}
            >
              <MyTickets />
            </ProtectedRoute>
          }
        />

        {/* ALL TICKETS - ADMIN AND AGENT */}
        <Route
          path="/tickets"
          element={
            <ProtectedRoute
              allowedRoles={["ADMIN", "AGENT"]}
            >
              <AllTickets />
            </ProtectedRoute>
          }
        />

        {/* TICKET DETAILS - ALL ROLES */}
        <Route
          path="/tickets/:id"
          element={
            <ProtectedRoute
              allowedRoles={["ADMIN", "AGENT", "REQUESTER"]}
            >
              <TicketDetails />
            </ProtectedRoute>
          }
        />

        {/* AGENT MANAGEMENT - ADMIN ONLY */}
        <Route
          path="/agents"
          element={
            <ProtectedRoute
              allowedRoles={["ADMIN"]}
            >
              <Agents />
            </ProtectedRoute>
          }
        />

        {/* USER APPROVALS - ADMIN ONLY */}
        <Route
          path="/user-approvals"
          element={
            <ProtectedRoute
              allowedRoles={["ADMIN"]}
            >
              <UserApprovals />
            </ProtectedRoute>
          }
        />

        {/* REPORTS - ADMIN ONLY */}
        <Route
          path="/reports"
          element={
            <ProtectedRoute
              allowedRoles={["ADMIN"]}
            >
              <Reports />
            </ProtectedRoute>
          }
        />

        {/* SETTINGS - ALL ROLES */}
        <Route
          path="/settings"
          element={
            <ProtectedRoute
              allowedRoles={["ADMIN", "AGENT", "REQUESTER"]}
            >
              <Settings />
            </ProtectedRoute>
          }
        />

        {/* UNKNOWN ROUTES */}
        <Route
          path="*"
          element={<Navigate to="/" replace />}
        />

      </Routes>
    </BrowserRouter>
  );
}

export default App;
