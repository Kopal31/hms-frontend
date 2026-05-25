import { useState, useEffect } from "react";
import { Stethoscope, Search, Plus, Edit2, Trash2, X } from "lucide-react";
import api from "../api";

export default function Doctors() {
  const [doctors, setDoctors] = useState([]);
  const [searchDoc, setSearchDoc] = useState("");
  const [loading, setLoading] = useState(true);

  // Modals
  const [docModalOpen, setDocModalOpen] = useState(false);
  const [editDoc, setEditDoc] = useState(null);
  const [docForm, setDocForm] = useState({
    name: "",
    specialization: "",
    email: "",
    phone: ""
  });

  const fetchDoctors = async () => {
    try {
      setLoading(true);
      const res = await api.get("/api/doctors");
      setDoctors(res.data);
    } catch (err) {
      console.error("Failed to fetch doctors data", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDoctors();
  }, []);

  const handleOpenDocAddModal = () => {
    setEditDoc(null);
    setDocForm({ name: "", specialization: "", email: "", phone: "" });
    setDocModalOpen(true);
  };

  const handleOpenDocEditModal = (doctor) => {
    setEditDoc(doctor);
    setDocForm({
      name: doctor.name || "",
      specialization: doctor.specialization || "",
      email: doctor.email || "",
      phone: doctor.phone || ""
    });
    setDocModalOpen(true);
  };

  const handleDocSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editDoc) {
        await api.put(`/api/doctors/${editDoc.doctorId}`, docForm);
      } else {
        await api.post("/api/doctors", docForm);
      }
      setDocModalOpen(false);
      fetchDoctors();
    } catch (err) {
      console.error("Failed to save doctor", err);
    }
  };

  const handleDocDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this doctor? Linked appointments might be impacted.")) {
      try {
        await api.delete(`/api/doctors/${id}`);
        fetchDoctors();
      } catch (err) {
        console.error("Failed to delete doctor", err);
      }
    }
  };

  const filteredDoctors = doctors.filter(doc =>
    doc.name?.toLowerCase().includes(searchDoc.toLowerCase()) ||
    doc.specialization?.toLowerCase().includes(searchDoc.toLowerCase())
  );

  return (
    <div>
      <div className="page-header">
        <div className="title-area">
          <h1>Doctors Directory</h1>
          <p>Register, update, and manage medical specialists and hospital practitioners.</p>
        </div>
        
        <button className="btn btn-primary" onClick={handleOpenDocAddModal}>
          <Plus size={16} />
          <span>Add Doctor</span>
        </button>
      </div>

      <div className="toolbar">
        <div className="search-box">
          <Search />
          <input 
            className="search-input" 
            placeholder="Search by specialist name or department..." 
            value={searchDoc}
            onChange={(e) => setSearchDoc(e.target.value)}
          />
        </div>
      </div>

      <div className="glass-card">
        {loading ? (
          <div style={{ textAlign: "center", padding: "40px" }}>
            <h4 style={{ color: "var(--text-secondary)" }}>Loading doctors registry...</h4>
          </div>
        ) : filteredDoctors.length === 0 ? (
          <div className="empty-state">
            <Stethoscope />
            <p>No doctor records found.</p>
          </div>
        ) : (
          <div className="table-container">
            <table className="hms-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Practitioner Name</th>
                  <th>Specialty / Department</th>
                  <th>Email Address</th>
                  <th>Phone</th>
                  <th style={{ textAlign: "right" }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredDoctors.map((doc) => (
                  <tr key={doc.doctorId}>
                    <td style={{ fontWeight: "700", color: "var(--text-secondary)" }}>
                      #{doc.doctorId}
                    </td>
                    <td style={{ fontWeight: "600" }}>{doc.name}</td>
                    <td>
                      <span style={{ background: "rgba(139, 92, 246, 0.12)", color: "#a78bfa", padding: "4px 10px", borderRadius: "8px", fontSize: "12px", fontWeight: "600" }}>
                        {doc.specialization}
                      </span>
                    </td>
                    <td>{doc.email}</td>
                    <td>{doc.phone}</td>
                    <td style={{ textAlign: "right" }}>
                      <div className="action-buttons" style={{ justifyContent: "flex-end" }}>
                        <button 
                          className="btn btn-secondary btn-icon" 
                          onClick={() => handleOpenDocEditModal(doc)}
                        >
                          <Edit2 size={14} />
                        </button>
                        <button 
                          className="btn btn-danger btn-icon" 
                          onClick={() => handleDocDelete(doc.doctorId)}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Doctor Modal */}
      {docModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h2>{editDoc ? "Edit Practitioner Profile" : "Register New Practitioner"}</h2>
              <button className="close-btn" onClick={() => setDocModalOpen(false)}>
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleDocSubmit}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">Doctor Name</label>
                  <input 
                    className="form-input" 
                    placeholder="Enter name"
                    value={docForm.name}
                    onChange={(e) => setDocForm({ ...docForm, name: e.target.value })}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Department / Specialization</label>
                  <input 
                    className="form-input" 
                    placeholder="e.g. Cardiology, Pediatrics"
                    value={docForm.specialization}
                    onChange={(e) => setDocForm({ ...docForm, specialization: e.target.value })}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Email Address</label>
                  <input 
                    className="form-input" 
                    type="email"
                    placeholder="practitioner@hms.com"
                    value={docForm.email}
                    onChange={(e) => setDocForm({ ...docForm, email: e.target.value })}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Phone Number</label>
                  <input 
                    className="form-input" 
                    placeholder="e.g. +1 555-0199"
                    value={docForm.phone}
                    onChange={(e) => setDocForm({ ...docForm, phone: e.target.value })}
                    required
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setDocModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  {editDoc ? "Save Changes" : "Register Specialist"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
