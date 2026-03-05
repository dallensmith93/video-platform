import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import { Input } from "../ui/Input";
import { Button } from "../ui/Button";
import logo from "../../assets/framerush-logo.svg";
import { useAuth } from "../../app/auth-context";

export function TopNav() {
  const [q, setQ] = useState("");
  const nav = useNavigate();
  const { user, logout } = useAuth();

  function goSearch() {
    nav(`/search?q=${encodeURIComponent(q)}`);
  }

  return (
    <header style={{ position: "sticky", top: 0, zIndex: 3, padding: 12, borderBottom: "1px solid var(--line)", backdropFilter: "blur(8px)", background: "rgba(8,7,12,.84)" }}>
      <div style={{ display: "grid", gridTemplateColumns: "280px 1fr 180px", gap: 12, alignItems: "center" }}>
        <Link to="/" style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <img src={logo} alt="FrameRush logo" width={32} height={32} />
          <div>
            <div style={{ fontWeight: 800, letterSpacing: 1.2, lineHeight: 1, background: "linear-gradient(90deg,#F5DC9A,#DE9A3B)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>FRAMERUSH</div>
          </div>
        </Link>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            goSearch();
          }}
          style={{ display: "grid", gridTemplateColumns: "1fr auto", gap: 8 }}
        >
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search videos" />
          <Button type="submit" variant="ghost">Search</Button>
        </form>
        <div style={{ display: "flex", justifyContent: "flex-end", gap: 8 }}>
          {!user ? (
            <Button variant="ghost" onClick={() => nav("/login")}>Sign In</Button>
          ) : (
            <>
              <div title={user.email} style={{ width: 36, height: 36, borderRadius: "50%", display: "grid", placeItems: "center", border: "1px solid var(--line)", background: "#1c1523", color: "#f5dc9a", fontWeight: 700 }}>
                {user.email[0]?.toUpperCase()}
              </div>
              <Button variant="ghost" onClick={() => logout()}>Logout</Button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}