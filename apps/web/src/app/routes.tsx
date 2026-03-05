import { Navigate, Route, Routes } from "react-router-dom";
import { Shell } from "../components/layout/Shell";
import { Home } from "../pages/Home";
import { Watch } from "../pages/Watch";
import { Upload } from "../pages/Upload";
import { Channel } from "../pages/Channel";
import { Search } from "../pages/Search";

export function AppRoutes() {
  return (
    <Shell>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/watch/:id" element={<Watch />} />
        <Route path="/upload" element={<Upload />} />
        <Route path="/channel/:id" element={<Channel />} />
        <Route path="/search" element={<Search />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Shell>
  );
}
