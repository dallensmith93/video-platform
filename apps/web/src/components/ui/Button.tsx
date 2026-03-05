import type { ButtonHTMLAttributes } from "react";

type Props = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "ghost" };

export function Button({ variant = "primary", style, ...rest }: Props) {
  return (
    <button
      {...rest}
      style={{
        border: "1px solid var(--line)",
        borderRadius: 10,
        padding: "10px 14px",
        color: "var(--text)",
        background: variant === "primary" ? "linear-gradient(90deg,#1f8f52,#2db46a)" : "var(--panel-2)",
        cursor: "pointer",
        transition: "transform .15s ease, opacity .15s ease",
        ...style,
      }}
    />
  );
}
