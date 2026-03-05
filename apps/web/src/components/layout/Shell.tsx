import type { ReactNode } from "react";
import { SideNav } from "./SideNav";
import { TopNav } from "./TopNav";

export function Shell({ children }: { children: ReactNode }) {
  return (
    <div>
      <TopNav />
      <div style={{ display: "flex", minHeight: "calc(100vh - 68px)" }}>
        <SideNav />
        <main style={{ flex: 1, padding: 16, maxWidth: 1400, margin: "0 auto", width: "100%" }}>{children}</main>
      </div>
    </div>
  );
}
