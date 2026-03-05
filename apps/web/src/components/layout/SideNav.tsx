import { NavLink } from "react-router-dom";

const items = [
  ["Home", "/"],
  ["Upload", "/upload"],
  ["Search", "/search?q=music"],
  ["Channel", "/channel/1"],
] as const;

export function SideNav() {
  return (
    <aside style={{ width: 220, padding: 14, borderRight: "1px solid var(--line)" }}>
      {items.map(([label, to]) => (
        <NavLink
          key={to}
          to={to}
          style={({ isActive }) => ({
            display: "block",
            marginBottom: 8,
            borderRadius: 10,
            padding: "10px 12px",
            background: isActive ? "#1a2a43" : "transparent",
            color: isActive ? "#dff7ea" : "var(--muted)",
            transition: "all .15s ease",
          })}
        >
          {label}
        </NavLink>
      ))}
    </aside>
  );
}
