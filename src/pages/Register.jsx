import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import { Link, useNavigate } from "react-router-dom";
import "../styles/auth.css";

export default function Register() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);
  const [messageType, setMessageType] = useState(""); // "success" | "error"

  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    const { error } = await supabase.auth.signUp({
      email,
      password,
    });

    setLoading(false);

    if (error) {
      setMessage(error.message);
      setMessageType("error");
    } else {
      setMessage(
        "Account created successfully! Please verify your email"
      );
      setMessageType("success");

    }
  };
useEffect(() => {
  supabase.auth.getSession().then(({ data }) => {
    if (data.session) {
      navigate("/dashboard");
    }
  });
}, []);
  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-header">
          <div className="auth-logo">$</div>
          <div className="auth-title">Create Account</div>
          <div className="auth-subtitle">USDT Profit Tracker</div>
        </div>

        <form className="auth-form" onSubmit={handleRegister}>
          <label>Email Address</label>
          <input
            type="email"
            required
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <label>Password</label>
          <input
            type="password"
            required
            placeholder="********"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          <button
            type="submit"
            className="auth-button"
            disabled={loading}
          >
            {loading ? "Creating..." : "Create Account"}
          </button>

          {/* Status Message */}
          {message && (
            <div className={`auth-message ${messageType}`}>
              {message}
            </div>
          )}
        </form>

        <div className="auth-footer">
          Already have an account? <Link to="/login">Login</Link>
        </div>
      </div>
    </div>
  );
}
