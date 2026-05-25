import { useState, useEffect } from "react";
import { Search, Plus, Trash2, X, FileText } from "lucide-react";
import api from "../api";

export default function Diagnostics() {
  const role = localStorage.getItem("role") || "ROLE_ADMIN";
  const isPatient = role === "ROLE_PATIENT";

  const [labReports, setLabReports] = useState([]);
  const [labTests, setLabTests] = useState([]);
  const [patients, setPatients] = useState([]);
  
  const [searchReport, setSearchReport] = useState("");
  const [loading, setLoading] = useState(true);

  // Modals
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [reportForm, setReportForm] = useState({
    patientId: "",
    labTestId: "",
    result: "",
    date: ""
  });

  const fetchData = async () => {
    try {
      setLoading(true);
      if (isPatient) {
        const reportsRes = await api.get("/api/labreports/my");
        setLabReports(reportsRes.data);
      } else {
        const [reportsRes, testsRes, patsRes] = await Promise.all([
          api.get("/api/lab-reports"),
          api.get("/api/lab-tests"),
          api.get("/api/patients")
        ]);
        setLabReports(reportsRes.data);
        setLabTests(testsRes.data);
        setPatients(patsRes.data);
      }
    } catch (err) {
      console.error("Failed to fetch diagnostics data", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleOpenReportAddModal = () => {
    setReportForm({
      patientId: patients[0]?.patientId || "",
      labTestId: labTests[0]?.testId || "",
      result: "",
      date: new Date().toISOString().split('T')[0]
    });
    setReportModalOpen(true);
  };

  const handleReportSubmit = async (e) => {
    e.preventDefault();
    try {
      const selectedPatient = patients.find(p => p.patientId === parseInt(reportForm.patientId, 10));
      const selectedTest = labTests.find(t => t.testId === parseInt(reportForm.labTestId, 10));

      const payload = {
        patient: selectedPatient,
        labTest: selectedTest,
        result: reportForm.result,
        date: reportForm.date
      };

      await api.post("/api/lab-reports", payload);
      setReportModalOpen(false);
      fetchData();
    } catch (err) {
      console.error("Failed to save lab report", err);
    }
  };

  const handleReportDelete = async (id) => {
    if (window.confirm("Delete this patient lab report?")) {
      try {
        await api.delete(`/api/lab-reports/${id}`);
        fetchData();
      } catch (err) {
        console.error("Failed to delete lab report", err);
      }
    }
  };

  const filteredReports = labReports.filter(rep =>
    (isPatient ? false : rep.patient?.name?.toLowerCase().includes(searchReport.toLowerCase())) ||
    rep.labTest?.testName?.toLowerCase().includes(searchReport.toLowerCase()) ||
    rep.result?.toLowerCase().includes(searchReport.toLowerCase())
  );

  const displayReports = searchReport === "" ? labReports : filteredReports;

  return (
    <div>
      <div className="page-header">
        <div className="title-area">
          <h1>{isPatient ? "My Lab Reports" : "Diagnostics & Lab Reports"}</h1>
          <p>
            {isPatient 
              ? "Review your medical test observations and practitioner diagnostic feedback." 
              : "Issue new patient lab diagnostics and review clinical observation records."}
          </p>
        </div>
        
        {!isPatient && (
          <button 
            className="btn btn-primary" 
            onClick={handleOpenReportAddModal}
            disabled={patients.length === 0 || labTests.length === 0}
          >
            <Plus size={16} />
            <span>Issue Lab Report</span>
          </button>
        )}
      </div>

      <div className="toolbar">
        <div className="search-box">
          <Search />
          <input 
            className="search-input" 
            placeholder={isPatient ? "Search by diagnostic test name or results..." : "Search by patient, test, or clinical result..."}
            value={searchReport}
            onChange={(e) => setSearchReport(e.target.value)}
          />
        </div>
      </div>

      <div className="glass-card">
        {loading ? (
          <div style={{ textAlign: "center", padding: "40px" }}>
            <h4 style={{ color: "var(--text-secondary)" }}>Loading reports database...</h4>
          </div>
        ) : displayReports.length === 0 ? (
          <div className="empty-state">
            <FileText />
            <p>No lab reports found.</p>
          </div>
        ) : (
          <div className="table-container">
            <table className="hms-table">
              <thead>
                <tr>
                  <th>Report ID</th>
                  {!isPatient && <th>Patient Name</th>}
                  <th>Diagnostic Test</th>
                  <th>Date</th>
                  <th>Clinical Observation</th>
                  {!isPatient && <th style={{ textAlign: "right" }}>Actions</th>}
                </tr>
              </thead>
              <tbody>
                {displayReports.map((rep) => (
                  <tr key={rep.reportId}>
                    <td style={{ fontWeight: "700", color: "var(--text-secondary)" }}>
                      #{rep.reportId}
                    </td>
                    {!isPatient && (
                      <td style={{ fontWeight: "600" }}>
                        {rep.patient?.name || `Patient #${rep.patientId || 'N/A'}`}
                      </td>
                    )}
                    <td style={{ fontWeight: "600" }}>
                      {rep.labTest?.testName || `Test #${rep.labTest?.testId || 'N/A'}`}
                    </td>
                    <td>{rep.date}</td>
                    <td style={{ maxWidth: "250px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                      {rep.result}
                    </td>
                    {!isPatient && (
                      <td style={{ textAlign: "right" }}>
                        <button 
                          className="btn btn-danger btn-icon" 
                          onClick={() => handleReportDelete(rep.reportId)}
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

      {/* Report Modal */}
      {reportModalOpen && !isPatient && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h2>Issue Diagnostic Lab Report</h2>
              <button className="close-btn" onClick={() => setReportModalOpen(false)}>
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleReportSubmit}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">Select Patient</label>
                  <select 
                    className="form-select"
                    value={reportForm.patientId}
                    onChange={(e) => setReportForm({ ...reportForm, patientId: e.target.value })}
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
                  <label className="form-label">Select Diagnostic Test</label>
                  <select 
                    className="form-select"
                    value={reportForm.labTestId}
                    onChange={(e) => setReportForm({ ...reportForm, labTestId: e.target.value })}
                    required
                  >
                    {labTests.map(t => (
                      <option key={t.testId} value={t.testId}>
                        {t.testName} (${t.cost?.toFixed(2)})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Test Date</label>
                  <input 
                    className="form-input" 
                    type="date"
                    value={reportForm.date}
                    onChange={(e) => setReportForm({ ...reportForm, date: e.target.value })}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Clinical Observations / Result Description</label>
                  <textarea 
                    className="form-input" 
                    rows={4}
                    placeholder="Enter clinical findings here..."
                    value={reportForm.result}
                    onChange={(e) => setReportForm({ ...reportForm, result: e.target.value })}
                    required
                    style={{ resize: "none" }}
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setReportModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Publish Lab Report
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
