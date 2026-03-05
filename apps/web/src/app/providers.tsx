import type { ReactNode } from "react";
import { useEffect } from "react";
import { register } from "../lib/api";
import { getToken, setToken } from "../lib/auth";

export function AppProviders({ children }: { children: ReactNode }) {
  useEffect(() => {
    if (getToken()) return;
    register("demo@local.dev", "secret123")
      .then((res) => setToken(res.accessToken))
      .catch(() => undefined);
  }, []);

  return <>{children}</>;
}
