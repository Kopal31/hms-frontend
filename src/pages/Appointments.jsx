import { useState, useEffect } from "react";
import { Calendar, Search, Plus, Edit2, Trash2, X } from "lucide-react";
import api from "../api";

export default function Appointments() {
  const role = localStorage.getItem("role") || "ROLE_ADMIN";
  const isPatient = role === "ROLE_PATIENT";

  const [appointments, setAppointments] = useState([]);
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editAppointment, setEditAppointment] = useState(null);

  const [form, setForm] = useState({
    patientId: "",
    doctorId: "",
    date: "",
    time: "10:00 AM",
    status: "Scheduled"
  });

  const fetchData = async () => {
    try {
      setLoading(true);
      if (isPatient) {
        const [appsRes, docsRes] = await Promise.all([
          api.get("/api/appointments/my"),
          api.get("/api/doctors")
        ]);
        setAppointments(appsRes.data);
        setDoctors(docsRes.data);
      } else {
        const [appsRes, patsRes, docsRes] = await Promise.all([
          api.get("/api/appointments"),
          api.get("/api/patients"),
          api.get("/api/doctors")
        ]);
        setAppointments(appsRes.data);
        setPatients(patsRes.data);
        setDoctors(docsRes.data);
      }
    } catch (err) {
      console.error("Failed to fetch appointments data", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleOpenAddModal = () => {
    setEditAppointment(null);
    setForm({
      patientId: isPatient ? "" : (patients[0]?.patientId || ""),
      doctorId: doctors[0]?.doctorId || "",
      date: new Date().toISOString().split('T')[0],
      time: "10:00 AM",
      status: "Scheduled"
    });
    setModalOpen(true);
  };

  const handleOpenEditModal = (app) => {
    setEditAppointment(app);
    setForm({
      patientId: app.patient?.patientId || app.patientId || "",
      doctorId: app.doctor?.doctorId || app.doctorId || "",
      date: app.date || "",
      time: app.time || "",
      status: app.status || "Scheduled"
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const selectedDoctor = doctors.find(d => d.doctorId === parseInt(form.doctorId, 10));

      if (isPatient) {
        const payload = {
          doctor: selectedDoctor,
          date: form.date,
          time: form.time,
          status: "Scheduled"
        };

        if (editAppointment) {
          await api.put(`/api/appointments/${editAppointment.appointmentId}`, payload);
        } else {
          await api.post("/api/appointments/my", payload);
        }
      } else {
        const selectedPatient = patients.find(p => p.patientId === parseInt(form.patientId, 10));
        const payload = {
          patient: selectedPatient,
          doctor: selectedDoctor,
          date: form.date,
          time: form.time,
          status: form.status
        };

        if (editAppointment) {
          await api.put(`/api/appointments/${editAppointment.appointmentId}`, payload);
        } else {
          await api.post("/api/appointments", payload);
        }
      }

      setModalOpen(false);
      fetchData();
    } catch (err) {
      console.error("Failed to save appointment", err);
    }
  };

  const handleDelete = async (id) => {
    const msg = isPatient 
      ? "Are you sure you want to cancel this appointment?" 
      : "Are you sure you want to cancel and delete this appointment?";
    
    if (window.confirm(msg)) {
      try {
        await api.delete(`/api/appointments/${id}`);
        fetchData();
      } catch (err) {
        console.error("Failed to delete appointment", err);
      }
    }
  };

  const filteredAppointments = appointments.filter(app =>
    (isPatient ? false : app.patient?.name?.toLowerCase().includes(search.toLowerCase())) ||
    app.doctor?.name?.toLowerCase().includes(search.toLowerCase()) ||
    app.status?.toLowerCase().includes(search.toLowerCase())
  );

  const displayAppointments = search === "" ? appointments : filteredAppointments;

  return (
    <div>
      <div className="page-header">
        <div className="title-area">
          <h1>{isPatient ? "My Consultations" : "Appointments Calendar"}</h1>
          <p>
            {isPatient 
              ? "Schedule sessions with medical specialists, manage bookings, and view treatment dates." 
              : "Book new consultations, reschedule active sessions, and oversee practitioner workloads."}
          </p>
        </div>
        <button 
          className="btn btn-primary" 
          onClick={handleOpenAddModal}
          disabled={(!isPatient && patients.length === 0) || doctors.length === 0}
        >
          <Plus size={16} />
          <span>Book Appointment</span>
        </button>
      </div>

      <div className="toolbar">
        <div className="search-box">
          <Search />
          <input 
            className="search-input" 
            placeholder={isPatient ? "Search by practitioner or status..." : "Search by patient, doctor, or status..."}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="glass-card">
        {loading ? (
          <div style={{ textAlign: "center", padding: "40px" }}>
            <h4 style={{ color: "var(--text-secondary)" }}>Loading appointments roster...</h4>
          </div>
        ) : displayAppointments.length === 0 ? (
          <div className="empty-state">
            <Calendar />
            <p>{isPatient ? "You have no appointments booked yet." : "No appointments found in the system."}</p>
          </div>
        ) : (
          <div className="table-container">
            <table className="hms-table">
              <thead>
                <tr>
                  <th>ID</th>
                  {!isPatient && <th>Patient Name</th>}
                  <th>Assigned Practitioner</th>
                  <th>Date</th>
                  <th>Time</th>
                  <th>Current Status</th>
                  <th style={{ textAlign: "right" }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {displayAppointments.map((app) => (
                  <tr key={app.appointmentId}>
                    <td style={{ fontWeight: "700", color: "var(--text-secondary)" }}>
                      #{app.appointmentId}
                    </td>
                    {!isPatient && (
                      <td style={{ fontWeight: "600" }}>
                        {app.patient?.name || `Patient #${app.patientId || 'N/A'}`}
                      </td>
                    )}
                    <td style={{ fontWeight: "600" }}>
                      {app.doctor?.name || `Dr. #${app.doctorId || 'N/A'}`} 
                      <span style={{ display: "block", fontSize: "11px", fontWeight: "400", color: "var(--text-secondary)" }}>
                        {app.doctor?.specialization}
                      </span>
                    </td>
                    <td style={{ fontWeight: "600" }}>{app.date}</td>
                    <td>{app.time}</td>
                    <td>
                      <span className={`badge ${app.status?.toLowerCase()}`}>
                        {app.status}
                      </span>
                    </td>
                    <td style={{ textAlign: "right" }}>
                      <div className="action-buttons" style={{ justifyContent: "flex-end" }}>
                        {/* Only allow rescheduling/deleting if not completed */}
                        {app.status !== "Completed" && (
                          <>
                            <button 
                              className="btn btn-secondary btn-icon" 
                              onClick={() => handleOpenEditModal(app)}
                            >
                              <Edit2 size={14} />
                            </button>
                            <button 
                              className="btn btn-danger btn-icon" 
                              onClick={() => handleDelete(app.appointmentId)}
                            >
                              <Trash2 size={14} />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {modalOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h2>{editAppointment ? "Reschedule Consultation" : "Schedule New Consultation"}</h2>
              <button className="close-btn" onClick={() => setModalOpen(false)}>
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                
                {!isPatient && (
                  <div className="form-group">
                    <label className="form-label">Select Patient</label>
                    <select 
                      className="form-select"
                      value={form.patientId}
                      onChange={(e) => setForm({ ...form, patientId: e.target.value })}
                      required
                    >
                      {patients.map(p => (
                        <option key={p.patientId} value={p.patientId}>
                          {p.name} (ID: #{p.patientId})
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div className="form-group">
                  <label className="form-label">Select Practitioner</label>
                  <select 
                    className="form-select"
                    value={form.doctorId}
                    onChange={(e) => setForm({ ...form, doctorId: e.target.value })}
                    required
                  >
                    {doctors.map(d => (
                      <option key={d.doctorId} value={d.doctorId}>
                        {d.name} ({d.specialization})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Date</label>
                    <input 
                      className="form-input" 
                      type="date"
                      value={form.date}
                      onChange={(e) => setForm({ ...form, date: e.target.value })}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Time</label>
                    <input 
                      className="form-input" 
                      placeholder="e.g. 10:00 AM"
                      value={form.time}
                      onChange={(e) => setForm({ ...form, time: e.target.value })}
                      required
                    />
                  </div>
                </div>

                {!isPatient && (
                  <div className="form-group">
                    <label className="form-label">Status</label>
                    <select 
                      className="form-select"
                      value={form.status}
                      onChange={(e) => setForm({ ...form, status: e.target.value })}
                    >
                      <option value="Scheduled">Scheduled</option>
                      <option value="Completed">Completed</option>
                      <option value="Cancelled">Cancelled</option>
                    </select>
                  </div>
                )}
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  {editAppointment ? "Confirm Reschedule" : "Confirm Booking"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
