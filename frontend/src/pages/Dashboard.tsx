import { useState, useEffect } from "react";
import { Link } from "react-router";
import { Swords, BookOpen, Target } from "lucide-react";
import { useUserStore } from "../stores/userStore";
import { useTrainingStore } from "../stores/trainingStore";
import api from "../services/api";
import type { Rating, TimeControl } from "../types";

const TIME_CONTROL_LABELS: Record<TimeControl, string> = {
  bullet: "Bullet",
  blitz: "Blitz",
  rapid: "Rapid",
};

export default function Dashboard() {
  const { user } = useUserStore();
  const { pendingPracticeCount } = useTrainingStore();
  const [ratings, setRatings] = useState<Rating[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        const { data } = await api.get("/users/me");
        if (data?.ratings) setRatings(data.ratings);
      } catch {
        setRatings([
          { timeControl: "bullet", rating: 800, rd: 350, gamesPlayed: 0 },
          { timeControl: "blitz", rating: 800, rd: 350, gamesPlayed: 0 },
          { timeControl: "rapid", rating: 800, rd: 350, gamesPlayed: 0 },
        ]);
      } finally {
        setIsLoading(false);
      }
    }
    fetchData();
  }, []);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-400" />
      </div>
    );
  }

  const pendingCount = pendingPracticeCount();

  return (
    <div className="min-h-screen bg-slate-950 py-8">
      <div className="max-w-6xl mx-auto px-4">
        <div className="flex items-center gap-4 mb-8">
          {user?.avatarUrl && (
            <img
              src={user.avatarUrl}
              alt={user.displayName}
              className="w-16 h-16 rounded-full"
            />
          )}
          <div>
            <h1 className="text-3xl font-bold text-white">
              Welcome back, {user?.displayName || "Player"}
            </h1>
            <p className="text-slate-400">Ready to improve your game?</p>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            {/* Quick actions */}
            <div className="grid sm:grid-cols-3 gap-4">
              <Link
                to="/play"
                className="bg-slate-900 border border-slate-700 rounded-xl p-5 hover:border-emerald-500 transition group text-center"
              >
                <Swords className="w-8 h-8 text-emerald-400 mx-auto mb-2" />
                <h3 className="text-white font-medium group-hover:text-emerald-400 transition">
                  Play
                </h3>
              </Link>
              <Link
                to="/training"
                className="bg-slate-900 border border-slate-700 rounded-xl p-5 hover:border-emerald-500 transition group text-center"
              >
                <BookOpen className="w-8 h-8 text-blue-400 mx-auto mb-2" />
                <h3 className="text-white font-medium group-hover:text-emerald-400 transition">
                  Train
                </h3>
              </Link>
              <Link
                to="/practice"
                className="bg-slate-900 border border-slate-700 rounded-xl p-5 hover:border-emerald-500 transition group text-center relative"
              >
                <Target className="w-8 h-8 text-amber-400 mx-auto mb-2" />
                <h3 className="text-white font-medium group-hover:text-emerald-400 transition">
                  Practice
                </h3>
                {pendingCount > 0 && (
                  <span className="absolute top-3 right-3 bg-emerald-600 text-white text-xs font-bold w-6 h-6 rounded-full flex items-center justify-center">
                    {pendingCount}
                  </span>
                )}
              </Link>
            </div>

            {/* Ratings */}
            <div className="bg-slate-900 border border-slate-700 rounded-xl p-6">
              <h2 className="text-lg font-semibold text-white mb-4">
                Your Ratings
              </h2>
              <div className="grid sm:grid-cols-3 gap-4">
                {(["bullet", "blitz", "rapid"] as TimeControl[]).map((tc) => {
                  const r = ratings.find((r) => r.timeControl === tc);
                  return (
                    <div
                      key={tc}
                      className="bg-slate-800 rounded-lg p-4 text-center"
                    >
                      <p className="text-slate-400 text-sm mb-1">
                        {TIME_CONTROL_LABELS[tc]}
                      </p>
                      <p className="text-3xl font-bold text-white">
                        {r?.rating || 800}
                      </p>
                      <p className="text-slate-500 text-xs mt-1">
                        {r?.gamesPlayed || 0} games
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Recent games placeholder */}
            <div className="bg-slate-900 border border-slate-700 rounded-xl p-6">
              <h2 className="text-lg font-semibold text-white mb-4">
                Recent Games
              </h2>
              <div className="text-center py-8">
                <p className="text-slate-500">No games played yet</p>
                <Link
                  to="/play"
                  className="text-emerald-400 text-sm hover:underline mt-2 inline-block"
                >
                  Play your first game
                </Link>
              </div>
            </div>
          </div>

          {/* Right column */}
          <div className="space-y-6">
            {pendingCount > 0 && (
              <div className="bg-emerald-900/20 border border-emerald-700 rounded-xl p-5">
                <h3 className="text-emerald-400 font-medium mb-2">
                  Practice Reminder
                </h3>
                <p className="text-slate-300 text-sm mb-3">
                  You have{" "}
                  <span className="font-bold text-emerald-400">
                    {pendingCount}
                  </span>{" "}
                  puzzle{pendingCount > 1 ? "s" : ""} waiting.
                </p>
                <Link
                  to="/practice"
                  className="block text-center bg-emerald-600 hover:bg-emerald-500 text-white py-2 rounded-lg transition text-sm font-medium"
                >
                  Practice Now
                </Link>
              </div>
            )}

            <div className="bg-slate-900 border border-slate-700 rounded-xl p-5">
              <h3 className="text-white font-medium mb-3">Training Progress</h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-slate-400 text-sm">
                    Techniques Started
                  </span>
                  <span className="text-white font-medium">0</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-400 text-sm">Practice Games</span>
                  <span className="text-white font-medium">0</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-400 text-sm">Puzzles Solved</span>
                  <span className="text-white font-medium">0</span>
                </div>
              </div>
              <Link
                to="/training"
                className="block text-center mt-4 text-emerald-400 text-sm hover:underline"
              >
                Start Training
              </Link>
            </div>

            <div className="bg-slate-900 border border-slate-700 rounded-xl p-5">
              <h3 className="text-white font-medium mb-3">Quick Stats</h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-slate-400 text-sm">Total Games</span>
                  <span className="text-white font-medium">0</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-400 text-sm">Win Rate</span>
                  <span className="text-white font-medium">—</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
