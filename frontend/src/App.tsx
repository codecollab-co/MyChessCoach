import { BrowserRouter, Routes, Route } from "react-router";
import AuthProvider from "./components/auth/AuthProvider";
import ProtectedRoute from "./components/auth/ProtectedRoute";
import Navbar from "./components/layout/Navbar";
import { HomePage } from "./pages/HomePage";
import Login from "./pages/Login";
import Play from "./pages/Play";
import PlayComputer from "./pages/PlayComputer";
import Training from "./pages/Training";
import TechniqueDetail from "./pages/TechniqueDetail";
import PracticeQueue from "./pages/PracticeQueue";
import Dashboard from "./pages/Dashboard";
import GameReplay from "./pages/GameReplay";
import PlayPvP from "./pages/PlayPvP";

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <div className="min-h-screen bg-slate-950">
          <Navbar />
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/login" element={<Login />} />
            <Route path="/play" element={<Play />} />
            <Route path="/play/computer" element={<PlayComputer />} />
            <Route path="/play/pvp" element={<PlayPvP />} />
            <Route path="/training" element={<Training />} />
            <Route path="/training/:id" element={<TechniqueDetail />} />
            <Route path="/practice" element={<PracticeQueue />} />
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              }
            />
            <Route path="/games/:id" element={<GameReplay />} />
          </Routes>
        </div>
      </AuthProvider>
    </BrowserRouter>
  );
}
