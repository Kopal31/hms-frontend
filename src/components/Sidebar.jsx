import { Link, useLocation, useNavigate } from "react-router-dom";
import { 
  LayoutDashboard, 
  Users, 
  Stethoscope, 
  Calendar, 
  TestTube, 
  Pill, 
  Receipt,
  LogOut,
  Activity
} from "lucide-react";

const rawItems = [
  { name: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
  { name: "Patients", path: "/patients", icon: Users, adminOnly: true },
  { name: "Doctors", path: "/doctors", icon: Stethoscope, adminOnly: true },
  { name: "Appointments", path: "/appointments", icon: Calendar },
  { name: "Diagnostics (Lab)", path: "/diagnostics", icon: TestTube, patientLabel: "My Lab Reports" },
  { name: "Pharmacy & Rx", path: "/pharmacy", icon: Pill, patientLabel: "My Prescriptions" },
  { name: "Billing & Revenue", path: "/billing", icon: Receipt, patientLabel: "My Invoices" },
];

export default function Sidebar() {
  const location = useLocation();
  const navigate = useNavigate();
  
  const email = localStorage.getItem("email") || "admin@hms.com";
  const role = localStorage.getItem("role") || "ROLE_ADMIN";
  const displayRole = role.replace("ROLE_", "");
  const isPatient = role === "ROLE_PATIENT";

  const items = rawItems
    .filter(item => !(isPatient && item.adminOnly))
    .map(item => ({
      ...item,
      name: (isPatient && item.patientLabel) ? item.patientLabel : item.name
    }));

  const handleLogout = () => {
    localStorage.clear();
    navigate("/");
  };

  return (
    <aside className="sidebar">
      <div className="logo-container">
        <div className="logo-icon">
          <Activity size={22} />
        </div>
        <span className="logo-text">HMS Portal</span>
      </div>

      <nav className="nav-links">
        {items.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;
          return (
            <Link 
              key={item.name} 
              to={item.path} 
              className={`nav-link ${isActive ? 'active' : ''}`}
            >
              <Icon />
              <span>{item.name}</span>
            </Link>
          );
        })}
      </nav>

      <div className="sidebar-footer">
        <div className="user-profile">
          <div className="user-avatar">
            {email.substring(0, 2).toUpperCase()}
          </div>
          <div className="user-info">
            <h4>{email}</h4>
            <p>{displayRole}</p>
          </div>
        </div>
        <button className="logout-btn" onClick={handleLogout}>
          <LogOut size={14} />
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  );
}
