import { useState, useEffect } from "react";
import { Pill, Search, Plus, Edit2, Trash2, X, FileSpreadsheet } from "lucide-react";
import api from "../api";

export default function Pharmacy() {
  const role = localStorage.getItem("role") || "ROLE_ADMIN";
  const isPatient = role === "ROLE_PATIENT";

  const [activeTab, setActiveTab] = useState("prescriptions"); // "prescriptions" or "inventory"
  const [prescriptions, setPrescriptions] = useState([]);
  const [medicines, setMedicines] = useState([]);
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  
  const [searchPres, setSearchPres] = useState("");
  const [searchMed, setSearchMed] = useState("");
  const [loading, setLoading] = useState(true);

  // Modals
  const [presModalOpen, setPresModalOpen] = useState(false);
  const [presForm, setPresForm] = useState({
    patientId: "",
    doctorId: "",
    date: "",
    selectedMedicines: [] // Array of medicine IDs
  });

  const [medModalOpen, setMedModalOpen] = useState(false);
  const [editMed, setEditMed] = useState(null);
  const [medForm, setMedForm] = useState({
    name: "",
    price: "",
    quantity: ""
  });

  const fetchData = async () => {
    try {
      setLoading(true);
      if (isPatient) {
        const presRes = await api.get("/api/prescriptions/my");
        setPrescriptions(presRes.data);
      } else {
        const [presRes, medsRes, patsRes, docsRes] = await Promise.all([
          api.get("/api/prescriptions"),
          api.get("/api/medicines"),
          api.get("/api/patients"),
          api.get("/api/doctors")
        ]);
        setPrescriptions(presRes.data);
        setMedicines(medsRes.data);
        setPatients(patsRes.data);
        setDoctors(docsRes.data);
      }
    } catch (err) {
      console.error("Failed to fetch pharmacy data", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Prescription CRUD
  const handleOpenPresAddModal = () => {
    setPresForm({
      patientId: patients[0]?.patientId || "",
      doctorId: doctors[0]?.doctorId || "",
      date: new Date().toISOString().split('T')[0],
      selectedMedicines: []
    });
    setPresModalOpen(true);
  };

  const handleMedicineToggle = (medId) => {
    const list = [...presForm.selectedMedicines];
    const index = list.indexOf(medId);
    if (index > -1) {
      list.splice(index, 1);
    } else {
      list.push(medId);
    }
    setPresForm({ ...presForm, selectedMedicines: list });
  };

  const handlePresSubmit = async (e) => {
    e.preventDefault();
    if (presForm.selectedMedicines.length === 0) {
      alert("Please select at least one medicine to prescribe.");
      return;
    }

    try {
      const selectedPatient = patients.find(p => p.patientId === parseInt(presForm.patientId, 10));
      const selectedDoctor = doctors.find(d => d.doctorId === parseInt(presForm.doctorId, 10));
      const selectedMedObjects = medicines.filter(m => presForm.selectedMedicines.includes(m.medicineId));

      const payload = {
        patient: selectedPatient,
        doctor: selectedDoctor,
        date: presForm.date,
        medicines: selectedMedObjects
      };

      await api.post("/api/prescriptions", payload);
      setPresModalOpen(false);
      fetchData();
    } catch (err) {
      console.error("Failed to save prescription", err);
    }
  };

  const handlePresDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this prescription?")) {
      try {
        await api.delete(`/api/prescriptions/${id}`);
        fetchData();
      } catch (err) {
        console.error("Failed to delete prescription", err);
      }
    }
  };

  // Medicine CRUD
  const handleOpenMedAddModal = () => {
    setEditMed(null);
    setMedForm({ name: "", price: "", quantity: "" });
    setMedModalOpen(true);
  };

  const handleOpenMedEditModal = (med) => {
    setEditMed(med);
    setMedForm({
      name: med.name || "",
      price: med.price || "",
      quantity: med.quantity || ""
    });
    setMedModalOpen(true);
  };

  const handleMedSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        name: medForm.name,
        price: parseFloat(medForm.price),
        quantity: parseInt(medForm.quantity, 10)
      };

      if (editMed) {
        await api.put(`/api/medicines/${editMed.medicineId}`, payload);
      } else {
        await api.post("/api/medicines", payload);
      }
      setMedModalOpen(false);
      fetchData();
    } catch (err) {
      console.error("Failed to save medicine", err);
    }
  };

  const handleMedDelete = async (id) => {
    if (window.confirm("Remove this medicine from stock?")) {
      try {
        await api.delete(`/api/medicines/${id}`);
        fetchData();
      } catch (err) {
        console.error("Failed to delete medicine", err);
      }
    }
  };

  const filteredPrescriptions = prescriptions.filter(pres =>
    (isPatient ? false : pres.patient?.name?.toLowerCase().includes(searchPres.toLowerCase())) ||
    pres.doctor?.name?.toLowerCase().includes(searchPres.toLowerCase())
  );

  const filteredMedicines = medicines.filter(m =>
    m.name?.toLowerCase().includes(searchMed.toLowerCase())
  );

  const displayPrescriptions = searchPres === "" ? prescriptions : filteredPrescriptions;

  return (
    <div>
      <div className="page-header">
        <div className="title-area">
          <h1>{isPatient ? "My Prescriptions" : "Pharmacy & Prescriptions"}</h1>
          <p>
            {isPatient 
              ? "View medications and treatment instructions issued by your practitioners." 
              : "Supervise medication inventories, dispatch active prescriptions, and log clinical treatment plans."}
          </p>
        </div>
        
        {!isPatient && (
          activeTab === "prescriptions" ? (
            <button 
              className="btn btn-primary" 
              onClick={handleOpenPresAddModal}
              disabled={patients.length === 0 || doctors.length === 0 || medicines.length === 0}
            >
              <Plus size={16} />
              <span>Create Prescription</span>
            </button>
          ) : (
            <button className="btn btn-primary" onClick={handleOpenMedAddModal}>
              <Plus size={16} />
              <span>Add Medicine</span>
            </button>
          )
        )}
      </div>

      {!isPatient && (
        <div className="tab-header">
          <button 
            className={`tab-btn ${activeTab === "prescriptions" ? "active" : ""}`}
            onClick={() => setActiveTab("prescriptions")}
          >
            Patient Prescriptions
          </button>
          <button 
            className={`tab-btn ${activeTab === "inventory" ? "active" : ""}`}
            onClick={() => setActiveTab("inventory")}
          >
            Pharmacy Inventory
          </button>
        </div>
      )}

      {activeTab === "prescriptions" ? (
        <>
          <div className="toolbar">
            <div className="search-box">
              <Search />
              <input 
                className="search-input" 
                placeholder={isPatient ? "Search by prescribing doctor..." : "Search by patient or prescribing doctor..."}
                value={searchPres}
                onChange={(e) => setSearchPres(e.target.value)}
              />
            </div>
          </div>

          <div className="glass-card">
            {loading ? (
              <div style={{ textAlign: "center", padding: "40px" }}>
                <h4 style={{ color: "var(--text-secondary)" }}>Loading treatments database...</h4>
              </div>
            ) : displayPrescriptions.length === 0 ? (
              <div className="empty-state">
                <FileSpreadsheet />
                <p>No prescriptions found.</p>
              </div>
            ) : (
              <div className="table-container">
                <table className="hms-table">
                  <thead>
                    <tr>
                      <th>Prescription ID</th>
                      {!isPatient && <th>Patient Name</th>}
                      <th>Prescribed By</th>
                      <th>Date</th>
                      <th>Medications Prescribed</th>
                      {!isPatient && <th style={{ textAlign: "right" }}>Actions</th>}
                    </tr>
                  </thead>
                  <tbody>
                    {displayPrescriptions.map((pres) => (
                      <tr key={pres.prescriptionId}>
                        <td style={{ fontWeight: "700", color: "var(--text-secondary)" }}>
                          #{pres.prescriptionId}
                        </td>
                        {!isPatient && (
                          <td style={{ fontWeight: "600" }}>{pres.patient?.name || `Patient #${pres.patientId || 'N/A'}`}</td>
                        )}
                        <td style={{ fontWeight: "600" }}>{pres.doctor?.name || `Dr. #${pres.doctor?.doctorId || 'N/A'}`}</td>
                        <td>{pres.date}</td>
                        <td>
                          <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
                            {pres.medicines?.map((m) => (
                              <span key={m.medicineId} style={{ background: "rgba(59, 130, 246, 0.12)", color: "#60a5fa", padding: "4px 8px", borderRadius: "8px", fontSize: "11px", fontWeight: "600" }}>
                                {m.name}
                              </span>
                            )) || <span style={{ color: "var(--text-muted)", fontSize: "12px" }}>None</span>}
                          </div>
                        </td>
                        {!isPatient && (
                          <td style={{ textAlign: "right" }}>
                            <button 
                              className="btn btn-danger btn-icon" 
                              onClick={() => handlePresDelete(pres.prescriptionId)}
                            >
                              <Trash2 size={14} />
                            </button>
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      ) : (
        // Standard inventory rendering (admin/staff only)
        <>
          <div className="toolbar">
            <div className="search-box">
              <Search />
              <input 
                className="search-input" 
                placeholder="Search drug names..." 
                value={searchMed}
                onChange={(e) => setSearchMed(e.target.value)}
              />
            </div>
          </div>

          <div className="glass-card">
            {loading ? (
              <div style={{ textAlign: "center", padding: "40px" }}>
                <h4 style={{ color: "var(--text-secondary)" }}>Loading stock levels...</h4>
              </div>
            ) : filteredMedicines.length === 0 ? (
              <div className="empty-state">
                <Pill />
                <p>No medicines found.</p>
              </div>
            ) : (
              <div className="table-container">
                <table className="hms-table">
                  <thead>
                    <tr>
                      <th>Medicine ID</th>
                      <th>Drug / Medicine Name</th>
                      <th>Unit Price ($)</th>
                      <th>Current Stock</th>
                      <th>Stock Level</th>
                      <th style={{ textAlign: "right" }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredMedicines.map((m) => {
                      const isLowStock = m.quantity < 30;
                      return (
                        <tr key={m.medicineId}>
                          <td style={{ fontWeight: "700", color: "var(--text-secondary)" }}>
                            #{m.medicineId}
                          </td>
                          <td style={{ fontWeight: "600" }}>{m.name}</td>
                          <td style={{ fontWeight: "700", color: "var(--accent-green)" }}>
                            ${m.price?.toFixed(2)}
                          </td>
                          <td style={{ fontWeight: "600" }}>{m.quantity} units</td>
                          <td>
                            <span className={`badge ${isLowStock ? 'pending' : 'active'}`}>
                              {isLowStock ? 'Low Stock' : 'In Stock'}
                            </span>
                          </td>
                          <td style={{ textAlign: "right" }}>
                            <div className="action-buttons" style={{ justifyContent: "flex-end" }}>
                              <button 
                                className="btn btn-secondary btn-icon" 
                                onClick={() => handleOpenMedEditModal(m)}
                              >
                                <Edit2 size={14} />
                              </button>
                              <button 
                                className="btn btn-danger btn-icon" 
                                onClick={() => handleMedDelete(m.medicineId)}
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}

      {/* Prescription Modal (Admin/Staff only) */}
      {presModalOpen && !isPatient && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h2>Issue Patient Prescription</h2>
              <button className="close-btn" onClick={() => setPresModalOpen(false)}>
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handlePresSubmit}>
              <div className="modal-body" style={{ maxHeight: "70vh", overflowY: "auto" }}>
                <div className="form-group">
                  <label className="form-label">Select Patient</label>
                  <select 
                    className="form-select"
                    value={presForm.patientId}
                    onChange={(e) => setPresForm({ ...presForm, patientId: e.target.value })}
                    required
                  >
                    {patients.map(p => (
                      <option key={p.patientId} value={p.patientId}>
                        {p.name} (ID: #{p.patientId})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Prescribing Specialist</label>
                  <select 
                    className="form-select"
                    value={presForm.doctorId}
                    onChange={(e) => setPresForm({ ...presForm, doctorId: e.target.value })}
                    required
                  >
                    {doctors.map(d => (
                      <option key={d.doctorId} value={d.doctorId}>
                        {d.name} ({d.specialization})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Issue Date</label>
                  <input 
                    className="form-input" 
                    type="date"
                    value={presForm.date}
                    onChange={(e) => setPresForm({ ...presForm, date: e.target.value })}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label" style={{ marginBottom: "12px" }}>Select Medications</label>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px", maxHeight: "180px", overflowY: "auto", padding: "12px", background: "#19203a", borderRadius: "10px", border: "1px solid var(--border-glass)" }}>
                    {medicines.map(m => {
                      const checked = presForm.selectedMedicines.includes(m.medicineId);
                      return (
                        <label key={m.medicineId} style={{ display: "flex", alignItems: "center", gap: "8px", cursor: "pointer", fontSize: "13px" }}>
                          <input 
                            type="checkbox"
                            checked={checked}
                            onChange={() => handleMedicineToggle(m.medicineId)}
                            style={{ width: "16px", height: "16px", accentColor: "var(--accent-blue)" }}
                          />
                          <span>{m.name} (${m.price?.toFixed(2)})</span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setPresModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Publish Prescription
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Medicine Modal (Admin/Staff only) */}
      {medModalOpen && !isPatient && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h2>{editMed ? "Edit Pharmacy Product" : "Restock Pharmacy Product"}</h2>
              <button className="close-btn" onClick={() => setMedModalOpen(false)}>
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleMedSubmit}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">Drug Name</label>
                  <input 
                    className="form-input" 
                    placeholder="e.g. Paracetamol, Insulin"
                    value={medForm.name}
                    onChange={(e) => setMedForm({ ...medForm, name: e.target.value })}
                    required
                  />
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Unit Price ($)</label>
                    <input 
                      className="form-input" 
                      type="number"
                      step="0.01"
                      placeholder="0.00"
                      value={medForm.price}
                      onChange={(e) => setMedForm({ ...medForm, price: e.target.value })}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Stock Quantity</label>
                    <input 
                      className="form-input" 
                      type="number"
                      placeholder="Stock quantity"
                      value={medForm.quantity}
                      onChange={(e) => setMedForm({ ...medForm, quantity: e.target.value })}
                      required
                    />
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setMedModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  {editMed ? "Save Changes" : "Restock Medication"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
