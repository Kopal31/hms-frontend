import { useState, useEffect } from "react";
import { Users, Search, Plus, Edit2, Trash2, X } from "lucide-react";
import api from "../api";

export default function Patients() {
  const [patients, setPatients] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editPatient, setEditPatient] = useState(null);
  
  const [form, setForm] = useState({
    name: "",
    age: "",
    gender: "Male",
    contact: "",
    address: ""
  });

  const fetchPatients = async () => {
    try {
      setLoading(true);
      const res = await api.get("/api/patients");
      setPatients(res.data);
    } catch (err) {
      console.error("Failed to fetch patients", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPatients();
  }, []);

  const handleOpenAddModal = () => {
    setEditPatient(null);
    setForm({ name: "", age: "", gender: "Male", contact: "", address: "" });
    setModalOpen(true);
  };

  const handleOpenEditModal = (patient) => {
    setEditPatient(patient);
    setForm({
      name: patient.name || "",
      age: patient.age || "",
      gender: patient.gender || "Male",
      contact: patient.contact || "",
      address: patient.address || ""
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...form,
        age: parseInt(form.age, 10)
      };

      if (editPatient) {
        await api.put(`/api/patients/${editPatient.patientId}`, payload);
      } else {
        await api.post("/api/patients", payload);
      }

      setModalOpen(false);
      fetchPatients();
    } catch (err) {
      console.error("Failed to save patient", err);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this patient record?")) {
      try {
        await api.delete(`/api/patients/${id}`);
        fetchPatients();
      } catch (err) {
        console.error("Failed to delete patient", err);
      }
    }
  };

  const filteredPatients = patients.filter(patient =>
    patient.name?.toLowerCase().includes(search.toLowerCase()) ||
    patient.contact?.includes(search)
  );

  return (
    <div>
      <div className="page-header">
        <div className="title-area">
          <h1>Patients Registry</h1>
          <p>Register, update, and manage all hospital patient profiles and demographics.</p>
        </div>
        <button className="btn btn-primary" onClick={handleOpenAddModal}>
          <Plus size={16} />
          <span>Add Patient</span>
        </button>
      </div>

      <div className="toolbar">
        <div className="search-box">
          <Search />
          <input 
            className="search-input" 
            placeholder="Search by name or contact number" 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="glass-card">
        {loading ? (
          <div style={{ textAlign: "center", padding: "40px" }}>
            <h4 style={{ color: "var(--text-secondary)" }}>Loading records...</h4>
          </div>
        ) : filteredPatients.length === 0 ? (
          <div className="empty-state">
            <Users />
            <p>No patient records found.</p>
          </div>
        ) : (
          <div className="table-container">
            <table className="hms-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Name</th>
                  <th>Age / Gender</th>
                  <th>Contact</th>
                  <th>Address</th>
                  <th style={{ textAlign: "right" }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredPatients.map((patient) => (
                  <tr key={patient.patientId}>
                    <td style={{ fontWeight: "700", color: "var(--text-secondary)" }}>
                      #{patient.patientId}
                    </td>
                    <td style={{ fontWeight: "600" }}>{patient.name}</td>
                    <td>
                      {patient.age} yrs / <span style={{ color: "var(--text-secondary)" }}>{patient.gender}</span>
                    </td>
                    <td>{patient.contact}</td>
                    <td>{patient.address}</td>
                    <td style={{ textAlign: "right" }}>
                      <div className="action-buttons" style={{ justifyContent: "flex-end" }}>
                        <button 
                          className="btn btn-secondary btn-icon" 
                          onClick={() => handleOpenEditModal(patient)}
                        >
                          <Edit2 size={14} />
                        </button>
                        <button 
                          className="btn btn-danger btn-icon" 
                          onClick={() => handleDelete(patient.patientId)}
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

      {modalOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h2>{editPatient ? "Edit Patient Record" : "Register New Patient"}</h2>
              <button className="close-btn" onClick={() => setModalOpen(false)}>
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">Full Name</label>
                  <input 
                    className="form-input" 
                    placeholder="Enter name"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    required
                  />
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Age</label>
                    <input 
                      className="form-input" 
                      type="number"
                      placeholder="Age"
                      value={form.age}
                      onChange={(e) => setForm({ ...form, age: e.target.value })}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Gender</label>
                    <select 
                      className="form-select"
                      value={form.gender}
                      onChange={(e) => setForm({ ...form, gender: e.target.value })}
                    >
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Contact Number</label>
                  <input 
                    className="form-input" 
                    placeholder="e.g. +1 555-0100"
                    value={form.contact}
                    onChange={(e) => setForm({ ...form, contact: e.target.value })}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Address</label>
                  <input 
                    className="form-input" 
                    placeholder="Residential address"
                    value={form.address}
                    onChange={(e) => setForm({ ...form, address: e.target.value })}
                    required
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  {editPatient ? "Save Changes" : "Register Patient"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
