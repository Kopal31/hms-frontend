import { Routes, Route, Navigate } from "react-router-dom";
import Sidebar from "./components/Sidebar";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Patients from "./pages/Patients";
import Doctors from "./pages/Doctors";
import Appointments from "./pages/Appointments";
import Diagnostics from "./pages/Diagnostics";
import Pharmacy from "./pages/Pharmacy";
import Billing from "./pages/Billing";

// Protected Layout that forces login if no JWT token is present
const ProtectedLayout = ({ children }) => {
  const token = localStorage.getItem("token");
  if (!token) {
    return <Navigate to="/" replace />;
  }
  return (
    <div className="layout">
      <Sidebar />
      <main className="content">{children}</main>
    </div>
  );
};

export default function App() {
  return (
    <Routes>
      {/* Public Route */}
      <Route path="/" element={<Login />} />

      {/* Protected Administrative Routes */}
      <Route path="/dashboard" element={<ProtectedLayout><Dashboard /></ProtectedLayout>} />
      <Route path="/patients" element={<ProtectedLayout><Patients /></ProtectedLayout>} />
      <Route path="/doctors" element={<ProtectedLayout><Doctors /></ProtectedLayout>} />
      <Route path="/appointments" element={<ProtectedLayout><Appointments /></ProtectedLayout>} />
      <Route path="/diagnostics" element={<ProtectedLayout><Diagnostics /></ProtectedLayout>} />
      <Route path="/pharmacy" element={<ProtectedLayout><Pharmacy /></ProtectedLayout>} />
      <Route path="/billing" element={<ProtectedLayout><Billing /></ProtectedLayout>} />

      {/* Fallback Catch-All */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
