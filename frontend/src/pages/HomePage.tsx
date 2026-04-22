import { Link } from "react-router";
import {
  Swords,
  BookOpen,
  Target,
  Trophy,
  Brain,
  TrendingUp,
  Users,
  Monitor,
  ChevronRight,
} from "lucide-react";
import { useUserStore } from "../stores/userStore";

export function HomePage() {
  const { isAuthenticated } = useUserStore();

  return (
    <div className="min-h-screen bg-slate-950">
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-emerald-900/20 to-slate-950" />
        <div className="relative max-w-6xl mx-auto px-6 pt-20 pb-24 text-center">
          <img
            src="/logo.png"
            alt="MyChessCoach"
            className="h-28 w-28 mx-auto mb-6"
          />
          <h1 className="text-5xl md:text-6xl font-bold text-white mb-4">
            MyChess<span className="text-emerald-400">Coach</span>
          </h1>
          <p className="text-xl text-slate-400 mb-3">Play. Learn. Improve.</p>
          <p className="text-slate-500 max-w-xl mx-auto mb-10">
            A chess platform that teaches you techniques used by grandmasters
            through interactive lessons, adaptive practice games, and post-game
            analysis.
          </p>
          <div className="flex items-center justify-center gap-4">
            <Link
              to={isAuthenticated ? "/play" : "/login"}
              className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white px-8 py-3 rounded-xl font-semibold text-lg transition"
            >
              <Swords className="w-5 h-5" />
              Start Playing
            </Link>
            <Link
              to="/training"
              className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 text-slate-200 px-8 py-3 rounded-xl font-semibold text-lg transition border border-slate-700"
            >
              <BookOpen className="w-5 h-5" />
              Explore Techniques
            </Link>
          </div>
        </div>
      </section>

      {/* Three pillars */}
      <section className="max-w-6xl mx-auto px-6 pb-20">
        <div className="grid md:grid-cols-3 gap-6">
          <Link
            to="/play"
            className="bg-slate-900 border border-slate-800 rounded-2xl p-8 hover:border-emerald-600 transition group"
          >
            <div className="w-12 h-12 bg-emerald-900/40 rounded-xl flex items-center justify-center mb-5">
              <Swords className="w-6 h-6 text-emerald-400" />
            </div>
            <h3 className="text-xl font-semibold text-white mb-2 group-hover:text-emerald-400 transition">
              Play
            </h3>
            <p className="text-slate-400 text-sm leading-relaxed">
              Challenge players online with real-time matchmaking or test your
              skills against Stockfish at any difficulty level.
            </p>
            <div className="flex items-center gap-1 mt-4 text-emerald-400 text-sm font-medium">
              <span>Play now</span>
              <ChevronRight className="w-4 h-4" />
            </div>
          </Link>

          <Link
            to="/training"
            className="bg-slate-900 border border-slate-800 rounded-2xl p-8 hover:border-emerald-600 transition group"
          >
            <div className="w-12 h-12 bg-blue-900/40 rounded-xl flex items-center justify-center mb-5">
              <BookOpen className="w-6 h-6 text-blue-400" />
            </div>
            <h3 className="text-xl font-semibold text-white mb-2 group-hover:text-emerald-400 transition">
              Learn
            </h3>
            <p className="text-slate-400 text-sm leading-relaxed">
              Master 50+ chess techniques with interactive step-by-step lessons
              covering openings, tactics, midgame, and endgame.
            </p>
            <div className="flex items-center gap-1 mt-4 text-emerald-400 text-sm font-medium">
              <span>Browse techniques</span>
              <ChevronRight className="w-4 h-4" />
            </div>
          </Link>

          <Link
            to="/practice"
            className="bg-slate-900 border border-slate-800 rounded-2xl p-8 hover:border-emerald-600 transition group"
          >
            <div className="w-12 h-12 bg-amber-900/40 rounded-xl flex items-center justify-center mb-5">
              <Target className="w-6 h-6 text-amber-400" />
            </div>
            <h3 className="text-xl font-semibold text-white mb-2 group-hover:text-emerald-400 transition">
              Practice
            </h3>
            <p className="text-slate-400 text-sm leading-relaxed">
              Solve puzzles tailored to your weaknesses. Every mistake becomes a
              learning opportunity in your personal practice queue.
            </p>
            <div className="flex items-center gap-1 mt-4 text-emerald-400 text-sm font-medium">
              <span>Start practicing</span>
              <ChevronRight className="w-4 h-4" />
            </div>
          </Link>
        </div>
      </section>

      {/* How it works */}
      <section className="border-t border-slate-800 bg-slate-900/50">
        <div className="max-w-6xl mx-auto px-6 py-20">
          <h2 className="text-3xl font-bold text-white text-center mb-3">
            How It Works
          </h2>
          <p className="text-slate-400 text-center mb-12 max-w-lg mx-auto">
            Our training system adapts to your skill level and builds muscle
            memory through progressive practice.
          </p>
          <div className="grid md:grid-cols-4 gap-8">
            {[
              {
                icon: BookOpen,
                title: "Learn a Technique",
                desc: "Interactive lessons teach you the theory behind each chess technique with annotated board positions.",
                step: "01",
              },
              {
                icon: Monitor,
                title: "Practice in Context",
                desc: "Play from realistic mid-game positions where the technique applies — no starting from move 1.",
                step: "02",
              },
              {
                icon: Brain,
                title: "Get Analyzed",
                desc: "After each game, receive move-by-move analysis highlighting what you did well and what you missed.",
                step: "03",
              },
              {
                icon: TrendingUp,
                title: "Level Up",
                desc: "Difficulty increases adaptively based on your performance, building real chess intuition over time.",
                step: "04",
              },
            ].map((item) => (
              <div key={item.step} className="text-center">
                <div className="text-emerald-500/30 text-5xl font-bold mb-3">
                  {item.step}
                </div>
                <div className="w-10 h-10 bg-slate-800 rounded-lg flex items-center justify-center mx-auto mb-3">
                  <item.icon className="w-5 h-5 text-emerald-400" />
                </div>
                <h4 className="text-white font-semibold mb-2">{item.title}</h4>
                <p className="text-slate-400 text-sm leading-relaxed">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features grid */}
      <section className="max-w-6xl mx-auto px-6 py-20">
        <h2 className="text-3xl font-bold text-white text-center mb-12">
          Everything You Need
        </h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[
            {
              icon: Swords,
              title: "Player vs Player",
              desc: "Real-time matchmaking with Bullet, Blitz, and Rapid time controls. Glicko-rated.",
            },
            {
              icon: Monitor,
              title: "Play vs Computer",
              desc: "Stockfish engine running in your browser at beginner to advanced difficulty.",
            },
            {
              icon: BookOpen,
              title: "50+ Techniques",
              desc: "Openings, tactics, midgame strategy, and endgame mastery — all with real positions.",
            },
            {
              icon: Target,
              title: "Smart Puzzles",
              desc: "Puzzles generated from your actual mistakes. Practice what matters most.",
            },
            {
              icon: TrendingUp,
              title: "Adaptive Difficulty",
              desc: "The engine adjusts to keep you in the optimal learning zone after every game.",
            },
            {
              icon: Trophy,
              title: "Rating System",
              desc: "Glicko rating tracks your progress across separate pools for each time control.",
            },
          ].map((item) => (
            <div
              key={item.title}
              className="bg-slate-900 border border-slate-800 rounded-xl p-6"
            >
              <item.icon className="w-5 h-5 text-emerald-400 mb-3" />
              <h4 className="text-white font-semibold mb-1">{item.title}</h4>
              <p className="text-slate-400 text-sm">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="border-t border-slate-800">
        <div className="max-w-2xl mx-auto px-6 py-20 text-center">
          <h2 className="text-3xl font-bold text-white mb-4">
            Ready to Improve Your Game?
          </h2>
          <p className="text-slate-400 mb-8">
            Join MyChessCoach and start learning techniques used by the world's
            best players.
          </p>
          <Link
            to={isAuthenticated ? "/dashboard" : "/login"}
            className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white px-8 py-3 rounded-xl font-semibold text-lg transition"
          >
            <Users className="w-5 h-5" />
            {isAuthenticated ? "Go to Dashboard" : "Sign in to Get Started"}
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-800 py-8">
        <div className="max-w-6xl mx-auto px-6 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <img src="/logo.png" alt="MyChessCoach" className="h-6 w-6" />
            <span className="text-slate-500 text-sm">MyChessCoach</span>
          </div>
          <p className="text-slate-600 text-sm">Play. Learn. Improve.</p>
        </div>
      </footer>
    </div>
  );
}
