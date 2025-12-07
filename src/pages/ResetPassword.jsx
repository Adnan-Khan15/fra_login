import React, { useState } from "react";
import axios from "axios";
import { useSearchParams, Link } from "react-router-dom";

export default function ResetPassword() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");

  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [msg, setMsg] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMsg("");

    if (password.length < 8) return setMsg("Password too short.");
    if (password !== confirm) return setMsg("Passwords do not match.");

    try {
      const res = await axios.post("/api/auth/reset", {
        token,
        newPassword: password,
      });
      setMsg(res.data.message);
    } catch {
      setMsg("Reset failed. Link may be expired.");
    }
  };

  return (
    <div style={{ padding: 20 }}>
      <h2>Reset Your Password</h2>
      <form onSubmit={handleSubmit}>
        <input
          type="password"
          placeholder="New password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <input
          type="password"
          placeholder="Confirm password"
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
        />
        <button type="submit">Reset password</button>
      </form>
      <p>{msg}</p>
      <Link to="/">Back to Login</Link>
    </div>
  );
}
