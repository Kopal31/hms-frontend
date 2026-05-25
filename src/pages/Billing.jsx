import { useState, useEffect } from "react";
import { Receipt, Search, Plus, Edit2, Trash2, X, DollarSign, CreditCard } from "lucide-react";
import api from "../api";

export default function Billing() {
  const role = localStorage.getItem("role") || "ROLE_ADMIN";
  const isPatient = role === "ROLE_PATIENT";

  const [activeTab, setActiveTab] = useState("bills"); // "bills" or "payments"
  const [bills, setBills] = useState([]);
  const [payments, setPayments] = useState([]);
  const [patients, setPatients] = useState([]);
  
  const [searchBill, setSearchBill] = useState("");
  const [searchPay, setSearchPay] = useState("");
  const [loading, setLoading] = useState(true);

  // Modals
  const [billModalOpen, setBillModalOpen] = useState(false);
  const [editBill, setEditBill] = useState(null);
  const [billForm, setBillForm] = useState({
    patientId: "",
    totalAmount: "",
    paymentStatus: "Pending",
    date: ""
  });

  const [payModalOpen, setPayModalOpen] = useState(false);
  const [payForm, setPayForm] = useState({
    billId: "",
    amount: "",
    paymentMode: "Credit Card"
  });

  const fetchData = async () => {
    try {
      setLoading(true);
      if (isPatient) {
        const [billsRes, paysRes] = await Promise.all([
          api.get("/api/billings/my"),
          api.get("/api/payments/my")
        ]);
        setBills(billsRes.data);
        setPayments(paysRes.data);
      } else {
        const [billsRes, paysRes, patsRes] = await Promise.all([
          api.get("/api/billings"),
          api.get("/api/payments"),
          api.get("/api/patients")
        ]);
        setBills(billsRes.data);
        setPayments(paysRes.data);
        setPatients(patsRes.data);
      }
    } catch (err) {
      console.error("Failed to fetch billing data", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Billing CRUD
  const handleOpenBillAddModal = () => {
    setEditBill(null);
    setBillForm({
      patientId: patients[0]?.patientId || "",
      totalAmount: "",
      paymentStatus: "Pending",
      date: new Date().toISOString().split('T')[0]
    });
    setBillModalOpen(true);
  };

  const handleOpenBillEditModal = (bill) => {
    setEditBill(bill);
    setBillForm({
      patientId: bill.patient?.patientId || bill.patientId || "",
      totalAmount: bill.totalAmount || "",
      paymentStatus: bill.paymentStatus || "Pending",
      date: bill.date || ""
    });
    setBillModalOpen(true);
  };

  const handleBillSubmit = async (e) => {
    e.preventDefault();
    try {
      const selectedPatient = patients.find(p => p.patientId === parseInt(billForm.patientId, 10));

      const payload = {
        patient: selectedPatient,
        totalAmount: parseFloat(billForm.totalAmount),
        paymentStatus: billForm.paymentStatus,
        date: billForm.date
      };

      if (editBill) {
        await api.put(`/api/billings/${editBill.billId}`, payload);
      } else {
        await api.post("/api/billings", payload);
      }
      setBillModalOpen(false);
      fetchData();
    } catch (err) {
      console.error("Failed to save bill", err);
    }
  };

  const handleBillDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this invoice? Linked payment transactions might be affected.")) {
      try {
        await api.delete(`/api/billings/${id}`);
        fetchData();
      } catch (err) {
        console.error("Failed to delete bill", err);
      }
    }
  };

  // Payment Logging
  const handleOpenPayLogModal = (bill = null) => {
    setPayForm({
      billId: bill ? bill.billId.toString() : (bills[0]?.billId?.toString() || ""),
      amount: bill ? bill.totalAmount.toString() : "",
      paymentMode: "Credit Card"
    });
    setPayModalOpen(true);
  };

  const handlePaySubmit = async (e) => {
    e.preventDefault();
    try {
      const selectedBill = bills.find(b => b.billId === parseInt(payForm.billId, 10));

      const payload = {
        billing: selectedBill,
        amount: parseFloat(payForm.amount),
        paymentMode: payForm.paymentMode
      };

      await api.post("/api/payments", payload);

      // Automatically update the bill paymentStatus to "Paid" if fully paid
      if (selectedBill && parseFloat(payForm.amount) >= selectedBill.totalAmount) {
        // Resolve Patient to avoid JPA problems
        const patientData = selectedBill.patient;
        await api.put(`/api/billings/${selectedBill.billId}`, {
          billId: selectedBill.billId,
          patient: patientData,
          totalAmount: selectedBill.totalAmount,
          date: selectedBill.date,
          paymentStatus: "Paid"
        });
      }

      setPayModalOpen(false);
      fetchData();
      setActiveTab("payments"); // switch to payments log tab
    } catch (err) {
      console.error("Failed to log payment", err);
    }
  };

  const handlePayDelete = async (id) => {
    if (window.confirm("Revert and delete this payment transaction?")) {
      try {
        await api.delete(`/api/payments/${id}`);
        fetchData();
      } catch (err) {
        console.error("Failed to delete payment", err);
      }
    }
  };

  const filteredBills = bills.filter(bill =>
    (isPatient ? false : bill.patient?.name?.toLowerCase().includes(searchBill.toLowerCase())) ||
    bill.paymentStatus?.toLowerCase().includes(searchBill.toLowerCase())
  );

  const filteredPayments = payments.filter(pay =>
    (isPatient ? false : pay.billing?.patient?.name?.toLowerCase().includes(searchPay.toLowerCase())) ||
    pay.paymentMode?.toLowerCase().includes(searchPay.toLowerCase())
  );

  const displayBills = searchBill === "" ? bills : filteredBills;
  const displayPayments = searchPay === "" ? payments : filteredPayments;

  return (
    <div>
      <div className="page-header">
        <div className="title-area">
          <h1>{isPatient ? "My Invoices & Receipts" : "Billing & Revenue"}</h1>
          <p>
            {isPatient 
              ? "View outstanding clinical charges, complete secure payments, and access transaction records." 
              : "Issue patient invoices, review transaction logs, and maintain clinic accounts ledger."}
          </p>
        </div>
        
        {!isPatient && (
          activeTab === "bills" ? (
            <button 
              className="btn btn-primary" 
              onClick={handleOpenBillAddModal}
              disabled={patients.length === 0}
            >
              <Plus size={16} />
              <span>Generate Invoice</span>
            </button>
          ) : (
            <button 
              className="btn btn-primary" 
              onClick={() => handleOpenPayLogModal(null)}
              disabled={bills.length === 0}
            >
              <Plus size={16} />
              <span>Record Payment</span>
            </button>
          )
        )}
      </div>

      <div className="tab-header">
        <button 
          className={`tab-btn ${activeTab === "bills" ? "active" : ""}`}
          onClick={() => setActiveTab("bills")}
        >
          Invoice Statements
        </button>
        <button 
          className={`tab-btn ${activeTab === "payments" ? "active" : ""}`}
          onClick={() => setActiveTab("payments")}
        >
          Payment Transactions
        </button>
      </div>

      {activeTab === "bills" ? (
        <>
          <div className="toolbar">
            <div className="search-box">
              <Search />
              <input 
                className="search-input" 
                placeholder={isPatient ? "Search invoices by status (Paid, Pending)..." : "Search invoices by patient name or status..."}
                value={searchBill}
                onChange={(e) => setSearchBill(e.target.value)}
              />
            </div>
          </div>

          <div className="glass-card">
            {loading ? (
              <div style={{ textAlign: "center", padding: "40px" }}>
                <h4 style={{ color: "var(--text-secondary)" }}>Loading billing records...</h4>
              </div>
            ) : displayBills.length === 0 ? (
              <div className="empty-state">
                <Receipt />
                <p>No billing invoices found.</p>
              </div>
            ) : (
              <div className="table-container">
                <table className="hms-table">
                  <thead>
                    <tr>
                      <th>Invoice ID</th>
                      {!isPatient && <th>Patient Name</th>}
                      <th>Total Amount</th>
                      <th>Due Date</th>
                      <th>Payment Status</th>
                      <th style={{ textAlign: "right" }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {displayBills.map((bill) => (
                      <tr key={bill.billId}>
                        <td style={{ fontWeight: "700", color: "var(--text-secondary)" }}>
                          #{bill.billId}
                        </td>
                        {!isPatient && <td style={{ fontWeight: "600" }}>{bill.patient?.name || `Patient #${bill.patientId || 'N/A'}`}</td>}
                        <td style={{ fontWeight: "700", color: "var(--text-primary)" }}>
                          ${bill.totalAmount?.toFixed(2)}
                        </td>
                        <td>{bill.date}</td>
                        <td>
                          <span className={`badge ${bill.paymentStatus?.toLowerCase()}`}>
                            {bill.paymentStatus}
                          </span>
                        </td>
                        <td style={{ textAlign: "right" }}>
                          <div className="action-buttons" style={{ justifyContent: "flex-end" }}>
                            {bill.paymentStatus?.toLowerCase() !== "paid" && (
                              <button 
                                className="btn btn-secondary btn-icon" 
                                title={isPatient ? "Pay Invoice" : "Collect Payment"}
                                onClick={() => handleOpenPayLogModal(bill)}
                                style={{ background: "rgba(16, 185, 129, 0.12)", color: "#34d399", borderColor: "rgba(16, 185, 129, 0.2)" }}
                              >
                                <DollarSign size={14} />
                                {isPatient && <span style={{ marginLeft: "4px", fontSize: "11px", fontWeight: "600" }}>Pay Now</span>}
                              </button>
                            )}
                            
                            {!isPatient && (
                              <>
                                <button 
                                  className="btn btn-secondary btn-icon" 
                                  onClick={() => handleOpenBillEditModal(bill)}
                                >
                                  <Edit2 size={14} />
                                </button>
                                <button 
                                  className="btn btn-danger btn-icon" 
                                  onClick={() => handleBillDelete(bill.billId)}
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
        </>
      ) : (
        <>
          <div className="toolbar">
            <div className="search-box">
              <Search />
              <input 
                className="search-input" 
                placeholder={isPatient ? "Search transactions by payment method..." : "Search transactions by patient name or mode..."}
                value={searchPay}
                onChange={(e) => setSearchPay(e.target.value)}
              />
            </div>
          </div>

          <div className="glass-card">
            {loading ? (
              <div style={{ textAlign: "center", padding: "40px" }}>
                <h4 style={{ color: "var(--text-secondary)" }}>Loading transaction logs...</h4>
              </div>
            ) : displayPayments.length === 0 ? (
              <div className="empty-state">
                <CreditCard />
                <p>No payment transactions recorded.</p>
              </div>
            ) : (
              <div className="table-container">
                <table className="hms-table">
                  <thead>
                    <tr>
                      <th>Transaction ID</th>
                      <th>Invoice ID</th>
                      {!isPatient && <th>Patient Name</th>}
                      <th>Amount Paid</th>
                      <th>Payment Mode</th>
                      {!isPatient && <th style={{ textAlign: "right" }}>Actions</th>}
                    </tr>
                  </thead>
                  <tbody>
                    {displayPayments.map((pay) => (
                      <tr key={pay.paymentId}>
                        <td style={{ fontWeight: "700", color: "var(--text-secondary)" }}>
                          #{pay.paymentId}
                        </td>
                        <td style={{ fontWeight: "700", color: "var(--text-secondary)" }}>
                          #{pay.billing?.billId || pay.billId || 'N/A'}
                        </td>
                        {!isPatient && <td style={{ fontWeight: "600" }}>{pay.billing?.patient?.name || `Patient #${pay.billing?.patientId || 'N/A'}`}</td>}
                        <td style={{ fontWeight: "700", color: "var(--accent-green)" }}>
                          ${pay.amount?.toFixed(2)}
                        </td>
                        <td>
                          <span style={{ background: "rgba(59, 130, 246, 0.12)", color: "#60a5fa", padding: "4px 10px", borderRadius: "8px", fontSize: "12px", fontWeight: "600" }}>
                            {pay.paymentMode}
                          </span>
                        </td>
                        {!isPatient && (
                          <td style={{ textAlign: "right" }}>
                            <button 
                              className="btn btn-danger btn-icon" 
                              onClick={() => handlePayDelete(pay.paymentId)}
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
      )}

      {/* Bill Modal (Admin/Staff only) */}
      {billModalOpen && !isPatient && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h2>{editBill ? "Update Invoice Statement" : "Generate Billing Invoice"}</h2>
              <button className="close-btn" onClick={() => setBillModalOpen(false)}>
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleBillSubmit}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">Select Patient</label>
                  <select 
                    className="form-select"
                    value={billForm.patientId}
                    onChange={(e) => setBillForm({ ...billForm, patientId: e.target.value })}
                    required
                  >
                    {patients.map(p => (
                      <option key={p.patientId} value={p.patientId}>
                        {p.name} (ID: #{p.patientId})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Total Invoice Amount ($)</label>
                    <input 
                      className="form-input" 
                      type="number"
                      step="0.01"
                      placeholder="0.00"
                      value={billForm.totalAmount}
                      onChange={(e) => setBillForm({ ...billForm, totalAmount: e.target.value })}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Payment Status</label>
                    <select 
                      className="form-select"
                      value={billForm.paymentStatus}
                      onChange={(e) => setBillForm({ ...billForm, paymentStatus: e.target.value })}
                    >
                      <option value="Pending">Pending</option>
                      <option value="Paid">Paid</option>
                      <option value="Overdue">Overdue</option>
                    </select>
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Invoice Date</label>
                  <input 
                    className="form-input" 
                    type="date"
                    value={billForm.date}
                    onChange={(e) => setBillForm({ ...billForm, date: e.target.value })}
                    required
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setBillModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  {editBill ? "Save Changes" : "Create Invoice"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Payment Modal */}
      {payModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h2>{isPatient ? "Complete Invoice Payment" : "Record Payment Transaction"}</h2>
              <button className="close-btn" onClick={() => setPayModalOpen(false)}>
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handlePaySubmit}>
              <div className="modal-body">
                {isPatient ? (
                  <div style={{ padding: "14px", background: "rgba(59, 130, 246, 0.05)", border: "1px solid rgba(59, 130, 246, 0.15)", borderRadius: "12px", marginBottom: "20px", fontSize: "13px" }}>
                    <strong>Invoice ID:</strong> #{payForm.billId}<br/>
                    <strong>Payable Amount:</strong> <span style={{ color: "var(--accent-green)", fontWeight: "700" }}>${parseFloat(payForm.amount || 0).toFixed(2)}</span>
                  </div>
                ) : (
                  <div className="form-group">
                    <label className="form-label">Select Invoice</label>
                    <select 
                      className="form-select"
                      value={payForm.billId}
                      onChange={(e) => {
                        const selectedBill = bills.find(b => b.billId === parseInt(e.target.value, 10));
                        setPayForm({
                          ...payForm,
                          billId: e.target.value,
                          amount: selectedBill ? selectedBill.totalAmount.toString() : ""
                        });
                      }}
                      required
                    >
                      {bills.map(b => (
                        <option key={b.billId} value={b.billId}>
                          Invoice #{b.billId} - {b.patient?.name} (${b.totalAmount?.toFixed(2)}) [{b.paymentStatus}]
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div className="form-group">
                  <label className="form-label">Payment Amount ($)</label>
                  <input 
                    className="form-input" 
                    type="number"
                    step="0.01"
                    placeholder="0.00"
                    value={payForm.amount}
                    onChange={(e) => setPayForm({ ...payForm, amount: e.target.value })}
                    required
                    disabled={isPatient} // Patients always pay in full
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">{isPatient ? "Select Payment Channel" : "Payment Method"}</label>
                  <select 
                    className="form-select"
                    value={payForm.paymentMode}
                    onChange={(e) => setPayForm({ ...payForm, paymentMode: e.target.value })}
                  >
                    <option value="Credit Card">Credit Card</option>
                    <option value="Cash" disabled={isPatient}>Cash</option>
                    <option value="Insurance Claim">Insurance Claim</option>
                    <option value="Bank Transfer">Bank Transfer</option>
                  </select>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setPayModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" style={{ background: "var(--accent-green)", borderColor: "var(--accent-green)" }}>
                  {isPatient ? "Process Transaction" : "Record Receipt"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
