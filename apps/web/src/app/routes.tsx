import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import { Shell } from "../components/layout/Shell";
import { Home } from "../pages/Home";
import { Watch } from "../pages/Watch";
import { Upload } from "../pages/Upload";
import { Channel } from "../pages/Channel";
import { Search } from "../pages/Search";
import { Login } from "../pages/Login";
import { Signup } from "../pages/Signup";
import { Shorts } from "../pages/Shorts";
import { useAuth } from "./auth-context";

function RequireAuth({ children }: { children: JSX.Element }) {
  const { user, loadingSession } = useAuth();
  const location = useLocation();
  if (loadingSession) return <p>Restoring session...</p>;
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  return children;
}

export function AppRoutes() {
  return (
    <Shell>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/watch/:id" element={<Watch />} />
        <Route path="/shorts" element={<Shorts />} />
        <Route path="/upload" element={<RequireAuth><Upload /></RequireAuth>} />
        <Route path="/channel/:id" element={<Channel />} />
        <Route path="/search" element={<Search />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Shell>
  );
}