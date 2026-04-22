import { Link } from "react-router";
import { useUserStore } from "../../stores/userStore";
import { logout } from "../../services/auth";
import {
  Swords,
  BookOpen,
  Target,
  LayoutDashboard,
  LogOut,
  LogIn,
} from "lucide-react";

export default function Navbar() {
  const { user, isAuthenticated } = useUserStore();

  const handleLogout = async () => {
    await logout();
  };

  return (
    <nav className="bg-slate-900 border-b border-slate-700">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-2">
            <Link to="/" className="flex items-center gap-2">
              <img src="/logo.png" alt="MyChessCoach" className="h-8 w-8" />
              <span className="text-white font-bold text-lg">
                MyChess<span className="text-emerald-400">Coach</span>
              </span>
            </Link>
          </div>

          <div className="hidden md:flex items-center gap-6">
            <Link
              to="/play"
              className="flex items-center gap-1.5 text-slate-300 hover:text-white transition"
            >
              <Swords className="w-4 h-4" />
              Play
            </Link>
            <Link
              to="/training"
              className="flex items-center gap-1.5 text-slate-300 hover:text-white transition"
            >
              <BookOpen className="w-4 h-4" />
              Training
            </Link>
            <Link
              to="/practice"
              className="flex items-center gap-1.5 text-slate-300 hover:text-white transition"
            >
              <Target className="w-4 h-4" />
              Practice
            </Link>
          </div>

          <div className="flex items-center gap-4">
            {isAuthenticated && user ? (
              <div className="flex items-center gap-3">
                <Link
                  to="/dashboard"
                  className="flex items-center gap-1.5 text-slate-300 hover:text-white transition"
                >
                  <LayoutDashboard className="w-4 h-4" />
                  Dashboard
                </Link>
                <img
                  src={user.avatarUrl}
                  alt={user.displayName}
                  className="h-8 w-8 rounded-full"
                />
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-1 text-slate-400 hover:text-white text-sm transition"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <Link
                to="/login"
                className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2 rounded-lg transition"
              >
                <LogIn className="w-4 h-4" />
                Sign in
              </Link>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
