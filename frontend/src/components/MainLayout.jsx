
import { Navigate } from "react-router-dom";

import Sidebar from "./layout/Sidebar.jsx";
import Topbar from "./layout/Topbar.jsx";

function MainLayout({ children }) {

  // Check whether the user is logged in
  const token = localStorage.getItem("token");

  // Redirect to login if JWT token is missing
  if (!token) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="app-layout">

      <Sidebar />

      <div className="main-section">

        <Topbar />

        <main className="main-content">
          {children}
        </main>

      </div>

    </div>
  );
}

export default MainLayout;
