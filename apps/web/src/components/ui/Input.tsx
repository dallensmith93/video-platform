import type { InputHTMLAttributes } from "react";

export function Input(props: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      style={{
        width: "100%",
        borderRadius: 10,
        border: "1px solid var(--line)",
        background: "#0d1624",
        color: "var(--text)",
        padding: "10px 12px",
      }}
    />
  );
}
