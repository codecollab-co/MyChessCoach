import { useState, useEffect } from "react";
import { Link } from "react-router";
import {
  BookOpen,
  Crosshair,
  Crown,
  Swords,
  type LucideIcon,
} from "lucide-react";
import { useTrainingStore } from "../stores/trainingStore";
import api from "../services/api";
import type { TechniqueCategory } from "../types";

const CATEGORY_CONFIG: Record<
  TechniqueCategory,
  { label: string; Icon: LucideIcon; color: string; bg: string }
> = {
  opening: {
    label: "Openings",
    Icon: BookOpen,
    color: "text-blue-400",
    bg: "bg-blue-900/40",
  },
  midgame: {
    label: "Midgame",
    Icon: Crosshair,
    color: "text-emerald-400",
    bg: "bg-emerald-900/40",
  },
  endgame: {
    label: "Endgame",
    Icon: Crown,
    color: "text-amber-400",
    bg: "bg-amber-900/40",
  },
  tactical: {
    label: "Tactics",
    Icon: Swords,
    color: "text-red-400",
    bg: "bg-red-900/40",
  },
};

const PLACEHOLDER_TECHNIQUES = [
  {
    id: "1",
    name: "Queen's Gambit",
    category: "opening" as TechniqueCategory,
    difficulty: 2,
    description:
      "A chess opening that starts with 1.d4 d5 2.c4. White offers a pawn to gain center control.",
    ecoCodes: ["D06"],
  },
  {
    id: "2",
    name: "Sicilian Defense",
    category: "opening" as TechniqueCategory,
    difficulty: 3,
    description:
      "The most popular response to 1.e4. Black fights for the center with c5.",
    ecoCodes: ["B20"],
  },
  {
    id: "3",
    name: "Italian Game",
    category: "opening" as TechniqueCategory,
    difficulty: 1,
    description:
      "A classical opening with 1.e4 e5 2.Nf3 Nc6 3.Bc4. Rapid development and center control.",
    ecoCodes: ["C50"],
  },
  {
    id: "4",
    name: "French Defense",
    category: "opening" as TechniqueCategory,
    difficulty: 2,
    description:
      "A solid defense with 1.e4 e6. Creates a strong pawn structure.",
    ecoCodes: ["C00"],
  },
  {
    id: "5",
    name: "King's Indian Defense",
    category: "opening" as TechniqueCategory,
    difficulty: 4,
    description:
      "A hypermodern defense where Black allows White to build a center, then counterattacks.",
    ecoCodes: ["E60"],
  },
  {
    id: "6",
    name: "Ruy Lopez",
    category: "opening" as TechniqueCategory,
    difficulty: 3,
    description:
      "One of the oldest openings. 1.e4 e5 2.Nf3 Nc6 3.Bb5 pressures the e5 pawn.",
    ecoCodes: ["C60"],
  },
  {
    id: "7",
    name: "Fork",
    category: "tactical" as TechniqueCategory,
    difficulty: 1,
    description:
      "A tactic where a single piece attacks two or more enemy pieces simultaneously.",
    ecoCodes: [],
  },
  {
    id: "8",
    name: "Pin",
    category: "tactical" as TechniqueCategory,
    difficulty: 2,
    description:
      "A tactic where a piece is immobilized because moving it would expose a more valuable piece.",
    ecoCodes: [],
  },
  {
    id: "9",
    name: "Skewer",
    category: "tactical" as TechniqueCategory,
    difficulty: 2,
    description:
      "An attack on a valuable piece that forces it to move, exposing a less valuable piece behind.",
    ecoCodes: [],
  },
  {
    id: "10",
    name: "Discovered Attack",
    category: "tactical" as TechniqueCategory,
    difficulty: 3,
    description:
      "Moving one piece reveals an attack by another piece. Powerful as a discovered check.",
    ecoCodes: [],
  },
  {
    id: "11",
    name: "Back Rank Mate",
    category: "tactical" as TechniqueCategory,
    difficulty: 2,
    description:
      "A checkmate on the back rank when the king is trapped by its own pawns.",
    ecoCodes: [],
  },
  {
    id: "12",
    name: "Pawn Structure",
    category: "midgame" as TechniqueCategory,
    difficulty: 3,
    description:
      "Understanding isolated, doubled, and passed pawns. The backbone of positional play.",
    ecoCodes: [],
  },
  {
    id: "13",
    name: "Outpost",
    category: "midgame" as TechniqueCategory,
    difficulty: 3,
    description:
      "A square in enemy territory protected by a pawn for powerful piece placement.",
    ecoCodes: [],
  },
  {
    id: "14",
    name: "King and Pawn Endgame",
    category: "endgame" as TechniqueCategory,
    difficulty: 2,
    description: "Opposition, key squares, and pawn promotion techniques.",
    ecoCodes: [],
  },
  {
    id: "15",
    name: "Rook Endgame",
    category: "endgame" as TechniqueCategory,
    difficulty: 4,
    description:
      "The most common endgame. Learn Lucena and Philidor positions.",
    ecoCodes: [],
  },
  {
    id: "16",
    name: "Caro-Kann Defense",
    category: "opening" as TechniqueCategory,
    difficulty: 2,
    description:
      "A solid opening with 1.e4 c6. Strong pawn structure with fewer weaknesses.",
    ecoCodes: ["B10"],
  },
  {
    id: "17",
    name: "Double Attack",
    category: "tactical" as TechniqueCategory,
    difficulty: 1,
    description:
      "Attacking two targets at once, forcing the opponent to choose which to save.",
    ecoCodes: [],
  },
  {
    id: "18",
    name: "Zwischenzug",
    category: "tactical" as TechniqueCategory,
    difficulty: 4,
    description:
      'An "in-between" move — instead of the expected response, you play a surprising intermediate move.',
    ecoCodes: [],
  },
];

export default function Training() {
  const { techniques, setTechniques, progress } = useTrainingStore();
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<
    TechniqueCategory | "all"
  >("all");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchTechniques() {
      try {
        const { data } = await api.get("/training/techniques");
        setTechniques(data);
      } catch {
        setTechniques(PLACEHOLDER_TECHNIQUES);
      } finally {
        setIsLoading(false);
      }
    }
    fetchTechniques();
  }, [setTechniques]);

  const filtered = techniques.filter((t) => {
    const matchesSearch =
      t.name.toLowerCase().includes(search.toLowerCase()) ||
      t.description.toLowerCase().includes(search.toLowerCase());
    const matchesCategory =
      selectedCategory === "all" || t.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const getProgress = (techniqueId: string) => {
    return progress.find((p) => p.techniqueId === techniqueId);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-400" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 py-8">
      <div className="max-w-6xl mx-auto px-4">
        <h1 className="text-3xl font-bold text-white mb-2">Training Mode</h1>
        <p className="text-slate-400 mb-8">
          Master chess techniques from the masters
        </p>

        <div className="flex flex-col sm:flex-row gap-4 mb-8">
          <input
            type="text"
            placeholder="Search techniques..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="flex-1 bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
          />
          <div className="flex gap-2 flex-wrap">
            <button
              onClick={() => setSelectedCategory("all")}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                selectedCategory === "all"
                  ? "bg-emerald-600 text-white"
                  : "bg-slate-800 text-slate-300 hover:bg-slate-700"
              }`}
            >
              All
            </button>
            {(
              Object.entries(CATEGORY_CONFIG) as [
                TechniqueCategory,
                (typeof CATEGORY_CONFIG)[TechniqueCategory],
              ][]
            ).map(([key, config]) => (
              <button
                key={key}
                onClick={() => setSelectedCategory(key)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                  selectedCategory === key
                    ? "bg-emerald-600 text-white"
                    : "bg-slate-800 text-slate-300 hover:bg-slate-700"
                }`}
              >
                <config.Icon className="w-4 h-4 inline" /> {config.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((technique) => {
            const prog = getProgress(technique.id);
            const config = CATEGORY_CONFIG[technique.category];
            return (
              <Link
                key={technique.id}
                to={`/training/${technique.id}`}
                className="bg-slate-900 border border-slate-700 rounded-xl p-5 hover:border-emerald-500 transition group"
              >
                <div className="flex items-start justify-between mb-3">
                  <div
                    className={`w-10 h-10 ${config.bg} rounded-lg flex items-center justify-center`}
                  >
                    <config.Icon className={`w-5 h-5 ${config.color}`} />
                  </div>
                  <span className="text-xs bg-slate-800 text-slate-400 px-2 py-1 rounded">
                    {config.label}
                  </span>
                </div>
                <h3 className="text-white font-semibold mb-1 group-hover:text-emerald-400 transition">
                  {technique.name}
                </h3>
                <p className="text-slate-400 text-sm mb-3 line-clamp-2">
                  {technique.description}
                </p>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <div
                        key={star}
                        className={`w-2 h-2 rounded-full ${star <= technique.difficulty ? "bg-emerald-400" : "bg-slate-700"}`}
                      />
                    ))}
                  </div>
                  {prog && (
                    <span className="text-xs text-emerald-400">
                      {prog.gamesPlayed} games played
                    </span>
                  )}
                </div>
              </Link>
            );
          })}
        </div>

        {filtered.length === 0 && (
          <div className="text-center py-12">
            <p className="text-slate-500 text-lg">No techniques found</p>
          </div>
        )}
      </div>
    </div>
  );
}
