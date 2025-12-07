import React, { useEffect, useState } from "react";
import axios from "axios";
import { useSearchParams, Link } from "react-router-dom";

export default function Verify() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");
  const [message, setMessage] = useState("Verifying...");

  useEffect(() => {
    if (!token) {
      setMessage("Invalid verification link.");
      return;
    }
    axios
      .post("/api/auth/verify", { token })
      .then((res) => setMessage(res.data.message))
      .catch(() => setMessage("Verification failed or expired."));
  }, [token]);

  return (
    <div style={{ padding: 20 }}>
      <h2>Email Verification</h2>
      <p>{message}</p>
      <Link to="/">Back to Login</Link>
    </div>
  );
}
