// SecureLoginSignupComponent.jsx
import React, { useState } from "react";
import axios from "axios";
import "./SecureAuth.css";

export default function SecureLoginSignupComponent() {
  const [mode, setMode] = useState("signup"); // 'login' | 'signup'
  const [form, setForm] = useState({ name: "", email: "", password: "", confirm: "" });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);

  function update(k, v){ setForm(prev => ({ ...prev, [k]: v })); setMessage(null); }

  async function handleSignup(e){
    e?.preventDefault();
    setMessage(null);
    if (!form.email || !form.password) return setMessage("Email and password required.");
    if (form.password.length < 8) return setMessage("Password must be at least 8 characters.");
    if (form.password !== form.confirm) return setMessage("Passwords do not match.");
    try {
      setLoading(true);
      const res = await axios.post("/api/auth/signup", { name: form.name, email: form.email, password: form.password });
      setMessage(res.data?.message || "Signup OK");
    } catch (err) {
      setMessage(err?.response?.data?.message || "Signup failed");
    } finally { setLoading(false); }
  }

  async function handleLogin(e){
    e?.preventDefault();
    setMessage(null);
    if (!form.email || !form.password) return setMessage("Email and password required.");
    try {
      setLoading(true);
      const res = await axios.post("/api/auth/login", { email: form.email, password: form.password });
      // on success you get { accessToken, user }
      setMessage("Login successful");
      // TODO: lift token to higher state or store (this component stays modular)
      // example: localStorage.setItem('access', res.data.accessToken)
    } catch (err) {
      setMessage(err?.response?.data?.message || "Login failed");
    } finally { setLoading(false); }
  }

  return (
    <div className="secure-auth-root" aria-live="polite">
      <div className="secure-auth-card" role="region" aria-label="Authentication panel">
        <div className="secure-hero">
          <h1>Access your account</h1>
          <p className="lead">Secure login & signup — accessible, responsive, and ready to integrate into your Van Manthan themed project.</p>

          <div className="features-row" aria-hidden>
            <div className="feature-pill">Fast setup</div>
            <div className="feature-pill">Email verification</div>
            <div className="feature-pill">HTTP-only refresh tokens</div>
          </div>
        </div>

        <div className="auth-panel" aria-label="Sign up or login form">
          <div className="auth-brand">
            <div className="brand-mark">🔒</div>
            <div>
              <div className="brand-title">Van Manthan Auth</div>
              <div className="small-muted">Sign in or create a secure account</div>
            </div>
          </div>

          <div className="tab-row" role="tablist" aria-label="Authentication modes">
            <button
              className={`tab-btn ${mode === "login" ? "active" : ""}`}
              role="tab"
              aria-selected={mode === "login"}
              onClick={() => setMode("login")}
            >
              Login
            </button>
            <button
              className={`tab-btn ${mode === "signup" ? "active" : ""}`}
              role="tab"
              aria-selected={mode === "signup"}
              onClick={() => setMode("signup")}
            >
              Sign up
            </button>
          </div>

          <form className="form-row" onSubmit={mode === "signup" ? handleSignup : handleLogin} noValidate>
            {mode === "signup" && (
              <>
                <label className="small-muted">Full name</label>
                <input className="input" value={form.name} onChange={e => update("name", e.target.value)} placeholder="Your full name" />
              </>
            )}

            <label className="small-muted">Email</label>
            <input className="input" value={form.email} onChange={e => update("email", e.target.value)} type="email" placeholder="you@domain.com" required />

            <label className="small-muted">Password</label>
            <input className="input" value={form.password} onChange={e => update("password", e.target.value)} type="password" placeholder="At least 8 characters" required />

            {mode === "signup" && (
              <>
                <label className="small-muted">Confirm password</label>
                <input className="input" value={form.confirm} onChange={e => update("confirm", e.target.value)} type="password" placeholder="Repeat password" required />
              </>
            )}

            <div className="actions">
              <button className="primary-btn" type="submit" disabled={loading}>
                {loading ? "Working..." : mode === "signup" ? "Create account" : "Sign in"}
              </button>

              <a className="ghost-btn link" href="/forgot-password">Forgot?</a>
            </div>

            {message && <div className="auth-footer" role="status">{message}</div>}
            <div style={{marginTop:6}} className="small-muted">
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
