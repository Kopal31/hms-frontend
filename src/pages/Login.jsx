import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Mail, Lock, Activity, AlertCircle, User, Calendar, Smartphone, Home, Heart } from "lucide-react";
import api from "../api";

export default function Login() {
  const navigate = useNavigate();

  const [portalMode, setPortalMode] = useState("admin"); // "admin" or "patient"
  const [isRegistering, setIsRegistering] = useState(false);

  const [form, setForm] = useState({
    email: "",
    password: ""
  });

  const [regForm, setRegForm] = useState({
    email: "",
    password: "",
    name: "",
    age: "",
    gender: "Male",
    contact: "",
    address: ""
  });

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(form.email)) {
      setError("Please enter a valid email address.");
      return;
    }

    if (form.password.length < 6) {
      setError("Password must contain at least 6 characters.");
      return;
    }

    setError("");
    setSuccess("");
    setLoading(true);

    try {
      const response = await api.post("/auth/login", {
        email: form.email,
        password: form.password
      });

      const { token, role } = response.data;
      localStorage.setItem("token", token);
      localStorage.setItem("role", role);
      localStorage.setItem("email", form.email);
      
      navigate("/dashboard");
    } catch (err) {
      console.error(err);
      setError(
        err.response?.data?.message || 
        "Invalid login credentials. Please verify your email and password."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!regForm.name.trim()) {
      setError("Name is required.");
      return;
    }

    if (!emailRegex.test(regForm.email)) {
      setError("Please enter a valid email address.");
      return;
    }

    if (regForm.password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    if (!regForm.age || parseInt(regForm.age, 10) <= 0) {
      setError("Please enter a valid age.");
      return;
    }

    setError("");
    setSuccess("");
    setLoading(true);

    try {
      const payload = {
        email: regForm.email,
        password: regForm.password,
        role: "ROLE_PATIENT",
        name: regForm.name,
        age: parseInt(regForm.age, 10),
        gender: regForm.gender,
        contact: regForm.contact,
        address: regForm.address
      };

      const res = await api.post("/auth/signup", payload);
      
      if (res.data && res.data.includes("already registered")) {
        setError(res.data);
        setLoading(false);
        return;
      }

      setSuccess("Account created successfully! Please log in below.");
      setIsRegistering(false);
      setForm({ email: regForm.email, password: regForm.password });
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || "Registration failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-card" style={{ maxWidth: isRegistering ? "480px" : "400px" }}>
        
        {/* Toggle Mode */}
        {!isRegistering && (
          <div style={{ display: "flex", gap: "8px", background: "rgba(255,255,255,0.03)", padding: "4px", borderRadius: "10px", marginBottom: "24px", border: "1px solid var(--border-glass)" }}>
            <button 
              type="button"
              className={`btn ${portalMode === "admin" ? "btn-primary" : "btn-secondary"}`}
              style={{ flex: 1, padding: "8px", fontSize: "12px", border: "none" }}
              onClick={() => { setPortalMode("admin"); setError(""); }}
            >
              Staff Portal
            </button>
            <button 
              type="button"
              className={`btn ${portalMode === "patient" ? "btn-primary" : "btn-secondary"}`}
              style={{ flex: 1, padding: "8px", fontSize: "12px", border: "none" }}
              onClick={() => { setPortalMode("patient"); setError(""); }}
            >
              Patient Portal
            </button>
          </div>
        )}

        {isRegistering ? (
          <form onSubmit={handleRegister}>
            <div className="login-header">
              <div className="login-header-icon" style={{ background: "rgba(16, 185, 129, 0.12)", color: "#10b981" }}>
                <Heart size={28} />
              </div>
              <h1>Patient Registration</h1>
              <p>Create your personal medical portal profile</p>
            </div>

            <div className="login-input-group">
              <User />
              <input
                className="login-input"
                type="text"
                placeholder="Full Name"
                value={regForm.name}
                onChange={(e) => setRegForm({ ...regForm, name: e.target.value })}
                required
                disabled={loading}
              />
            </div>

            <div className="login-input-group">
              <Mail />
              <input
                className="login-input"
                type="email"
                placeholder="Email Address"
                value={regForm.email}
                onChange={(e) => setRegForm({ ...regForm, email: e.target.value })}
                required
                disabled={loading}
              />
            </div>

            <div className="login-input-group">
              <Lock />
              <input
                className="login-input"
                type="password"
                placeholder="Password (min 6 chars)"
                value={regForm.password}
                onChange={(e) => setRegForm({ ...regForm, password: e.target.value })}
                required
                disabled={loading}
              />
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
              <div className="login-input-group">
                <Calendar />
                <input
                  className="login-input"
                  type="number"
                  placeholder="Age"
                  value={regForm.age}
                  onChange={(e) => setRegForm({ ...regForm, age: e.target.value })}
                  required
                  disabled={loading}
                />
              </div>
              <div className="login-input-group" style={{ paddingLeft: "10px" }}>
                <select
                  className="login-input"
                  value={regForm.gender}
                  onChange={(e) => setRegForm({ ...regForm, gender: e.target.value })}
                  style={{ background: "none", border: "none", color: "var(--text-primary)", outline: "none", cursor: "pointer", width: "100%" }}
                  disabled={loading}
                >
                  <option value="Male" style={{ background: "#111827", color: "#fff" }}>Male</option>
                  <option value="Female" style={{ background: "#111827", color: "#fff" }}>Female</option>
                  <option value="Other" style={{ background: "#111827", color: "#fff" }}>Other</option>
                </select>
              </div>
            </div>

            <div className="login-input-group">
              <Smartphone />
              <input
                className="login-input"
                type="tel"
                placeholder="Contact Number"
                value={regForm.contact}
                onChange={(e) => setRegForm({ ...regForm, contact: e.target.value })}
                required
                disabled={loading}
              />
            </div>

            <div className="login-input-group">
              <Home />
              <input
                className="login-input"
                type="text"
                placeholder="Home Address"
                value={regForm.address}
                onChange={(e) => setRegForm({ ...regForm, address: e.target.value })}
                required
                disabled={loading}
              />
            </div>

            {error && (
              <div className="login-error">
                <AlertCircle size={16} />
                <span>{error}</span>
              </div>
            )}

            <button 
              className="btn btn-primary full-btn" 
              type="submit"
              disabled={loading}
            >
              {loading ? "Registering..." : "Submit Registration"}
            </button>

            <button
              type="button"
              className="btn btn-secondary full-btn"
              style={{ marginTop: "10px" }}
              onClick={() => { setIsRegistering(false); setError(""); }}
              disabled={loading}
            >
              Back to Login
            </button>
          </form>
        ) : (
          <form onSubmit={handleLogin}>
            <div className="login-header">
              <div className="login-header-icon" style={portalMode === "patient" ? { background: "rgba(59, 130, 246, 0.12)", color: "#3b82f6" } : {}}>
                <Activity size={28} />
              </div>
              <h1>{portalMode === "admin" ? "HMS Administration" : "Patient Portal"}</h1>
              <p>{portalMode === "admin" ? "Authorised Administrative Access Only" : "Access your medical records and appointments"}</p>
            </div>

            <div className="login-input-group">
              <Mail />
              <input
                className="login-input"
                type="email"
                placeholder="Email Address"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                required
                disabled={loading}
              />
            </div>

            <div className="login-input-group">
              <Lock />
              <input
                className="login-input"
                type="password"
                placeholder="Password"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                required
                disabled={loading}
              />
            </div>

            {error && (
              <div className="login-error">
                <AlertCircle size={16} />
                <span>{error}</span>
              </div>
            )}

            {success && (
              <div style={{ display: "flex", alignItems: "center", gap: "8px", background: "rgba(16, 185, 129, 0.1)", border: "1px solid rgba(16, 185, 129, 0.2)", color: "#34d399", padding: "10px", borderRadius: "8px", fontSize: "13px", marginBottom: "16px" }}>
                <span>{success}</span>
              </div>
            )}

            <button 
              className="btn btn-primary full-btn" 
              type="submit"
              disabled={loading}
            >
              {loading ? "Signing In..." : "Sign In"}
            </button>

            {portalMode === "patient" && (
              <div style={{ marginTop: "16px", textAlign: "center", fontSize: "13px", color: "var(--text-secondary)" }}>
                New to our hospital?{" "}
                <button
                  type="button"
                  style={{ background: "none", border: "none", color: "var(--accent-blue)", fontWeight: "600", cursor: "pointer", padding: 0 }}
                  onClick={() => { setIsRegistering(true); setError(""); setSuccess(""); }}
                >
                  Register here
                </button>
              </div>
            )}

            {portalMode === "admin" && (
              <div style={{ marginTop: "24px", padding: "12px", background: "rgba(255,255,255,0.03)", borderRadius: "10px", fontSize: "11px", color: "var(--text-secondary)", textAlign: "center", border: "1px solid var(--border-glass)" }}>
                <span style={{ fontWeight: "700", color: "var(--text-primary)" }}>Seeded Credentials:</span><br/>
                Admin: <code style={{color: "var(--accent-blue)"}}>admin@hms.com</code> / <code>root123</code><br/>
                Staff: <code style={{color: "var(--accent-green)"}}>staff@hms.com</code> / <code>root123</code>
              </div>
            )}
          </form>
        )}
      </div>
    </div>
  );
}
