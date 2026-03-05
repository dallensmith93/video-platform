import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../app/auth-context";
import { Card } from "../components/ui/Card";
import { Button } from "../components/ui/Button";

function AuthField({ label, type, value, onChange }: { label: string; type: string; value: string; onChange: (v: string) => void }) {
  const active = value.length > 0;
  return (
    <label style={{ position: "relative", display: "block" }}>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        style={{ width: "100%", background: "#100e16", color: "var(--text)", border: "1px solid var(--line)", borderRadius: 12, padding: "18px 12px 10px" }}
      />
      <span style={{ position: "absolute", left: 12, top: active ? 6 : 14, fontSize: active ? 11 : 14, color: "var(--muted)", transition: "all .14s ease" }}>{label}</span>
    </label>
  );
}

export function Signup() {
  const { signup } = useAuth();
  const nav = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!email.includes("@")) return setError("Enter a valid email.");
    if (password.length < 6) return setError("Password must be at least 6 characters.");
    if (password !== confirm) return setError("Passwords do not match.");
    setLoading(true);
    try {
      await signup(email, password);
      nav("/upload", { replace: true });
    } catch {
      setError("Could not create account.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ minHeight: "70vh", display: "grid", placeItems: "center" }}>
      <Card className="fade-in" style={{ width: "100%", maxWidth: 440, padding: 20 }}>
        <h1 className="page-title" style={{ marginBottom: 6 }}>Create Account</h1>
        <p className="page-subtitle">Start publishing on FrameRush</p>
        {error ? <div style={{ marginBottom: 10, padding: 10, borderRadius: 10, border: "1px solid #6e2c37", background: "#31161d", color: "#ff9daa" }}>{error}</div> : null}
        <form onSubmit={onSubmit} style={{ display: "grid", gap: 10 }}>
          <AuthField label="Email" type="email" value={email} onChange={setEmail} />
          <AuthField label="Password" type="password" value={password} onChange={setPassword} />
          <AuthField label="Confirm Password" type="password" value={confirm} onChange={setConfirm} />
          <Button type="submit" disabled={loading}>{loading ? "Creating..." : "Create Account"}</Button>
        </form>
        <p style={{ color: "var(--muted)", marginTop: 12 }}>Already have an account? <Link to="/login" style={{ color: "var(--accent)" }}>Sign in</Link></p>
      </Card>
    </div>
  );
}