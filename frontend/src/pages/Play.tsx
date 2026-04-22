import { Link } from "react-router";
import { Monitor, Users } from "lucide-react";

export default function Play() {
  return (
    <div className="min-h-screen bg-slate-950 py-12">
      <div className="max-w-4xl mx-auto px-4">
        <h1 className="text-3xl font-bold text-white text-center mb-2">
          Play Chess
        </h1>
        <p className="text-slate-400 text-center mb-10">
          Choose your game mode
        </p>

        <div className="grid md:grid-cols-2 gap-6 max-w-2xl mx-auto">
          <Link
            to="/play/computer"
            className="bg-slate-900 border border-slate-700 rounded-xl p-8 hover:border-emerald-500 transition group text-center"
          >
            <div className="w-14 h-14 bg-emerald-900/40 rounded-xl flex items-center justify-center mx-auto mb-4">
              <Monitor className="w-7 h-7 text-emerald-400" />
            </div>
            <h2 className="text-xl font-semibold text-white mb-2 group-hover:text-emerald-400 transition">
              vs Computer
            </h2>
            <p className="text-slate-400 text-sm">
              Play against Stockfish at your skill level
            </p>
          </Link>

          <Link
            to="/play/pvp"
            className="bg-slate-900 border border-slate-700 rounded-xl p-8 hover:border-emerald-500 transition group text-center"
          >
            <div className="w-14 h-14 bg-blue-900/40 rounded-xl flex items-center justify-center mx-auto mb-4">
              <Users className="w-7 h-7 text-blue-400" />
            </div>
            <h2 className="text-xl font-semibold text-white mb-2 group-hover:text-emerald-400 transition">
              vs Player
            </h2>
            <p className="text-slate-400 text-sm">
              Challenge friends or find opponents online
            </p>
          </Link>
        </div>
      </div>
    </div>
  );
}
