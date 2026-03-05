import type { HTMLAttributes, ReactNode } from "react";

type Props = HTMLAttributes<HTMLDivElement> & { children: ReactNode };

export function Card({ children, style, ...rest }: Props) {
  return (
    <div
      {...rest}
      style={{
        background: "linear-gradient(180deg, var(--panel) 0%, var(--panel-2) 100%)",
        border: "1px solid var(--line)",
        borderRadius: "var(--radius)",
        boxShadow: "var(--shadow)",
        ...style,
      }}
    >
      {children}
    </div>
  );
}
