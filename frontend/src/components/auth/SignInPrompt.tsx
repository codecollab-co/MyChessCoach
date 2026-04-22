import { X, LogIn } from "lucide-react";
import { useNavigate } from "react-router";

interface SignInPromptProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  message?: string;
}

export default function SignInPrompt({
  isOpen,
  onClose,
  title,
  message,
}: SignInPromptProps) {
  const navigate = useNavigate();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl p-8 max-w-md w-full mx-4 relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-500 hover:text-white transition"
        >
          <X className="w-5 h-5" />
        </button>

        <img
          src="/logo.png"
          alt="MyChessCoach"
          className="h-16 w-16 mx-auto mb-4"
        />

        <h2 className="text-xl font-bold text-white text-center mb-2">
          {title || "Want to unlock more?"}
        </h2>

        <p className="text-slate-400 text-center text-sm mb-6">
          {message ||
            "Sign in to save your progress, track your rating, access all techniques, and get personalized analysis."}
        </p>

        <button
          onClick={() => navigate("/login")}
          className="w-full flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white py-3 rounded-xl font-semibold transition"
        >
          <LogIn className="w-5 h-5" />
          Sign in with Google
        </button>

        <button
          onClick={onClose}
          className="w-full mt-3 text-slate-500 hover:text-slate-300 text-sm py-2 transition"
        >
          Maybe later
        </button>
      </div>
    </div>
  );
}
