import { NavLink } from "react-router-dom";

const items = [["Home", "/"], ["Shorts", "/shorts"], ["Upload", "/upload"], ["Upload Short", "/upload?type=short"], ["Search", "/search?q=music"], ["Channel", "/channel/1"]] as const;

export function SideNav() {
  return (
    <aside style={{ width: 220, padding: 14, borderRight: "1px solid var(--line)" }}>
      {items.map(([label, to]) => (
        <NavLink key={to} to={to} style={({ isActive }) => ({ display: "block", marginBottom: 8, borderRadius: 10, padding: "10px 12px", background: isActive ? "#2a1f33" : "transparent", color: isActive ? "#f5dc9a" : "var(--muted)", transition: "all .15s ease" })}>{label}</NavLink>
      ))}
    </aside>
  );
}