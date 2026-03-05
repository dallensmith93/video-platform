import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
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

export function Login() {
  const { login } = useAuth();
  const nav = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const from = (location.state as { from?: string } | null)?.from ?? "/upload";

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!email.includes("@")) return setError("Enter a valid email.");
    if (password.length < 6) return setError("Password must be at least 6 characters.");
    setLoading(true);
    try {
      await login(email, password);
      nav(from, { replace: true });
    } catch {
      setError("Invalid credentials.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ minHeight: "70vh", display: "grid", placeItems: "center" }}>
      <Card className="fade-in" style={{ width: "100%", maxWidth: 440, padding: 20 }}>
        <h1 className="page-title" style={{ marginBottom: 6 }}>Sign In</h1>
        <p className="page-subtitle">Welcome back to FrameRush</p>
        {error ? <div style={{ marginBottom: 10, padding: 10, borderRadius: 10, border: "1px solid #6e2c37", background: "#31161d", color: "#ff9daa" }}>{error}</div> : null}
        <form onSubmit={onSubmit} style={{ display: "grid", gap: 10 }}>
          <AuthField label="Email" type="email" value={email} onChange={setEmail} />
          <AuthField label="Password" type="password" value={password} onChange={setPassword} />
          <Button type="submit" disabled={loading}>{loading ? "Signing in..." : "Sign In"}</Button>
        </form>
        <p style={{ color: "var(--muted)", marginTop: 12 }}>New creator? <Link to="/signup" style={{ color: "var(--accent)" }}>Create account</Link></p>
      </Card>
    </div>
  );
}