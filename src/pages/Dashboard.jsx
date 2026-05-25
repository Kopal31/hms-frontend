import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { 
  Users, 
  Stethoscope, 
  Calendar, 
  Receipt,
  ArrowUpRight,
  TrendingUp,
  Clock,
  User,
  Activity,
  Pill,
  TestTube,
  FileSpreadsheet
} from "lucide-react";
import api from "../api";

export default function Dashboard() {
  const navigate = useNavigate();
  const role = localStorage.getItem("role") || "ROLE_ADMIN";
  const isPatient = role === "ROLE_PATIENT";

  // Admin state
  const [stats, setStats] = useState({
    patients: 0,
    doctors: 0,
    appointments: 0,
    revenue: 0
  });
  const [recentAppointments, setRecentAppointments] = useState([]);

  // Patient state
  const [patientProfile, setPatientProfile] = useState(null);
  const [myAppointments, setMyAppointments] = useState([]);
  const [myPrescriptions, setMyPrescriptions] = useState([]);
  const [myLabReports, setMyLabReports] = useState([]);
  const [myBills, setMyBills] = useState([]);

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        if (isPatient) {
          const [profileRes, appRes, presRes, labRes, billsRes] = await Promise.all([
            api.get("/api/patients/me"),
            api.get("/api/appointments/my"),
            api.get("/api/prescriptions/my"),
            api.get("/api/labreports/my"),
            api.get("/api/billings/my")
          ]);
          setPatientProfile(profileRes.data);
          setMyAppointments(appRes.data);
          setMyPrescriptions(presRes.data);
          setMyLabReports(labRes.data);
          setMyBills(billsRes.data);
        } else {
          const [patientsRes, doctorsRes, appointmentsRes, billingRes] = await Promise.all([
            api.get("/api/patients"),
            api.get("/api/doctors"),
            api.get("/api/appointments"),
            api.get("/api/billings")
          ]);

          const patientsCount = patientsRes.data.length;
          const doctorsCount = doctorsRes.data.length;
          const appointmentsCount = appointmentsRes.data.length;
          const totalRevenue = billingRes.data.reduce((sum, bill) => sum + (bill.totalAmount || 0), 0);

          setStats({
            patients: patientsCount,
            doctors: doctorsCount,
            appointments: appointmentsCount,
            revenue: totalRevenue
          });
          setRecentAppointments(appointmentsRes.data.slice(-5).reverse());
        }
      } catch (err) {
        console.error("Dashboard data fetch failed", err);
        if (err.response?.status === 401) {
          localStorage.clear();
          navigate("/");
        }
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [navigate, isPatient]);

  if (loading) {
    return (
      <div style={{ display: "flex", justifyContent: "center", alignItems: "center", height: "80vh" }}>
        <h3 style={{ color: "var(--text-secondary)" }}>
          {isPatient ? "Securing connection to clinical profile..." : "Loading Administrative Panel..."}
        </h3>
      </div>
    );
  }

  // --- RENDERING PATIENT DASHBOARD ---
  if (isPatient) {
    const nextApp = myAppointments
      .filter(a => a.status !== "Completed" && a.status !== "Cancelled")
      .sort((a, b) => new Date(a.date) - new Date(b.date))[0];

    const outstandingBalance = myBills
      .filter(b => b.paymentStatus?.toLowerCase() !== "paid")
      .reduce((sum, b) => sum + (b.totalAmount || 0), 0);

    return (
      <div>
        <div className="page-header">
          <div className="title-area">
            <h1>Welcome back, {patientProfile?.name || "Patient"}</h1>
            <p>Your secure personal care desk. View your treatment timeline, lab stats, and invoices.</p>
          </div>
          <button className="btn btn-primary" onClick={() => navigate("/appointments")}>
            <Calendar size={16} />
            <span>Book New Appointment</span>
          </button>
        </div>

        {/* Patient Stats */}
        <div className="stats-grid">
          <div className="stat-card blue">
            <div className="stat-icon blue">
              <Calendar size={24} />
            </div>
            <div className="stat-info">
              <h3>My Appointments</h3>
              <p>{myAppointments.length}</p>
            </div>
          </div>

          <div className="stat-card purple">
            <div className="stat-icon purple">
              <Pill size={24} />
            </div>
            <div className="stat-info">
              <h3>My Prescriptions</h3>
              <p>{myPrescriptions.length}</p>
            </div>
          </div>

          <div className="stat-card yellow">
            <div className="stat-icon yellow">
              <TestTube size={24} />
            </div>
            <div className="stat-info">
              <h3>Diagnostic Reports</h3>
              <p>{myLabReports.length}</p>
            </div>
          </div>

          <div className="stat-card green">
            <div className="stat-icon green">
              <Receipt size={24} />
            </div>
            <div className="stat-info">
              <h3>Pending Invoices</h3>
              <p>${outstandingBalance.toFixed(2)}</p>
            </div>
          </div>
        </div>

        {/* Main layout */}
        <div className="dashboard-grid">
          <div className="glass-card">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
              <h3 style={{ fontSize: "18px", fontWeight: "700" }}>Upcoming Appointments</h3>
              <button className="btn btn-secondary btn-icon" onClick={() => navigate("/appointments")}>
                <ArrowUpRight size={16} />
              </button>
            </div>

            {myAppointments.length === 0 ? (
              <div className="empty-state">
                <Clock />
                <p>No appointments booked. Click the button above to request a consultation.</p>
              </div>
            ) : (
              <div className="table-container">
                <table className="hms-table">
                  <thead>
                    <tr>
                      <th>Date & Time</th>
                      <th>Specialist / Doctor</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {myAppointments.slice(0, 5).map((app) => (
                      <tr key={app.appointmentId}>
                        <td style={{ fontWeight: "600" }}>
                          {app.date} <span style={{ color: "var(--text-secondary)", fontSize: "12px", fontWeight: "400" }}>at {app.time}</span>
                        </td>
                        <td>{app.doctor?.name || `Dr. #${app.doctor?.doctorId || 'N/A'}`} ({app.doctor?.specialization || "General Medicine"})</td>
                        <td>
                          <span className={`badge ${app.status?.toLowerCase()}`}>
                            {app.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Profile Card */}
          <div className="dashboard-list">
            <div className="glass-card" style={{ height: "100%" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "20px" }}>
                <div style={{ color: "var(--accent-blue)", background: "rgba(59, 130, 246, 0.1)", padding: "8px", borderRadius: "10px" }}>
                  <User size={20} />
                </div>
                <h3 style={{ fontSize: "18px", fontWeight: "700" }}>My Profile</h3>
              </div>
              
              <div style={{ display: "flex", flexDirection: "column", gap: "14px", fontSize: "13px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", borderBottom: "1px solid var(--border-glass)", paddingBottom: "8px" }}>
                  <span style={{ color: "var(--text-secondary)" }}>Name</span>
                  <span style={{ fontWeight: "600" }}>{patientProfile?.name}</span>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", borderBottom: "1px solid var(--border-glass)", paddingBottom: "8px" }}>
                  <span style={{ color: "var(--text-secondary)" }}>Age / Gender</span>
                  <span style={{ fontWeight: "600" }}>{patientProfile?.age} / {patientProfile?.gender}</span>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", borderBottom: "1px solid var(--border-glass)", paddingBottom: "8px" }}>
                  <span style={{ color: "var(--text-secondary)" }}>Contact</span>
                  <span style={{ fontWeight: "600" }}>{patientProfile?.contact}</span>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", borderBottom: "1px solid var(--border-glass)", paddingBottom: "8px" }}>
                  <span style={{ color: "var(--text-secondary)" }}>Address</span>
                  <span style={{ fontWeight: "600", textAlign: "right" }}>{patientProfile?.address}</span>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <span style={{ color: "var(--text-secondary)" }}>Linked Email</span>
                  <span style={{ fontWeight: "600" }}>{patientProfile?.email}</span>
                </div>

                {nextApp && (
                  <div style={{ padding: "12px", background: "rgba(59, 130, 246, 0.05)", border: "1px solid rgba(59, 130, 246, 0.15)", borderRadius: "12px", marginTop: "10px" }}>
                    <h4 style={{ fontSize: "12px", fontWeight: "700", color: "#93c5fd" }}>Next Active Consultation</h4>
                    <p style={{ fontSize: "12px", color: "var(--text-secondary)", marginTop: "4px" }}>
                      with <strong>{nextApp.doctor?.name}</strong> on {nextApp.date} at {nextApp.time}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // --- RENDERING ADMINISTRATIVE DASHBOARD ---
  return (
    <div>
      <div className="page-header">
        <div className="title-area">
          <h1>Administrative Dashboard</h1>
          <p>Real-time analytics and central overview of your clinical operations.</p>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card blue">
          <div className="stat-icon blue">
            <Users size={24} />
          </div>
          <div className="stat-info">
            <h3>Total Patients</h3>
            <p>{stats.patients}</p>
          </div>
        </div>

        <div className="stat-card purple">
          <div className="stat-icon purple">
            <Stethoscope size={24} />
          </div>
          <div className="stat-info">
            <h3>Active Doctors</h3>
            <p>{stats.doctors}</p>
          </div>
        </div>

        <div className="stat-card yellow">
          <div className="stat-icon yellow">
            <Calendar size={24} />
          </div>
          <div className="stat-info">
            <h3>Scheduled Appointments</h3>
            <p>{stats.appointments}</p>
          </div>
        </div>

        <div className="stat-card green">
          <div className="stat-icon green">
            <Receipt size={24} />
          </div>
          <div className="stat-info">
            <h3>Total Revenue</h3>
            <p>${stats.revenue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
          </div>
        </div>
      </div>

      <div className="dashboard-grid">
        <div className="glass-card">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
            <h3 style={{ fontSize: "18px", fontWeight: "700" }}>Recent Appointments</h3>
            <button className="btn btn-secondary btn-icon" onClick={() => navigate("/appointments")}>
              <ArrowUpRight size={16} />
            </button>
          </div>

          {recentAppointments.length === 0 ? (
            <div className="empty-state">
              <Clock />
              <p>No appointments recorded in the system.</p>
            </div>
          ) : (
            <div className="table-container">
              <table className="hms-table">
                <thead>
                  <tr>
                    <th>Date & Time</th>
                    <th>Patient</th>
                    <th>Doctor</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {recentAppointments.map((app) => (
                    <tr key={app.appointmentId}>
                      <td style={{ fontWeight: "600" }}>
                        {app.date} <span style={{ color: "var(--text-secondary)", fontSize: "12px", fontWeight: "400" }}>at {app.time}</span>
                      </td>
                      <td>{app.patient?.name || `Patient #${app.patientId || 'N/A'}`}</td>
                      <td>{app.doctor?.name || `Dr. #${app.doctorId || 'N/A'}`}</td>
                      <td>
                        <span className={`badge ${app.status?.toLowerCase()}`}>
                          {app.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="dashboard-list">
          <div className="glass-card" style={{ height: "100%" }}>
            <h3 style={{ fontSize: "18px", fontWeight: "700", marginBottom: "20px" }}>System Metrics</h3>
            
            <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "16px", padding: "12px", background: "rgba(255,255,255,0.02)", borderRadius: "14px" }}>
                <div style={{ color: "var(--accent-blue)", background: "rgba(59, 130, 246, 0.1)", padding: "10px", borderRadius: "10px" }}>
                  <TrendingUp size={20} />
                </div>
                <div>
                  <h4 style={{ fontSize: "14px", fontWeight: "600" }}>Clinical Load</h4>
                  <p style={{ fontSize: "12px", color: "var(--text-secondary)" }}>Average patient-to-doctor ratio is {(stats.patients / (stats.doctors || 1)).toFixed(1)}</p>
                </div>
              </div>

              <div style={{ padding: "16px", background: "rgba(59, 130, 246, 0.05)", border: "1px solid rgba(59, 130, 246, 0.15)", borderRadius: "16px" }}>
                <h4 style={{ fontSize: "13px", fontWeight: "700", color: "#93c5fd" }}>Administrative Notice</h4>
                <p style={{ fontSize: "12px", color: "var(--text-secondary)", marginTop: "6px", lineHeight: "1.5" }}>
                  Database contains fully populated sample tables for Patients, Doctors, Lab Reports, Prescriptions, and Billing records.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
