import postgres from 'postgres';
import { drizzle } from 'drizzle-orm/postgres-js';
import * as schema from '../schema';

const DATABASE_URL =
  process.env.DATABASE_URL || 'postgres://localhost:5432/mychesscoach';

const techniques = [
  // ===== OPENINGS (15) =====
  {
    name: "Queen's Gambit",
    category: 'opening' as const,
    difficulty: 2,
    description:
      'A chess opening starting with 1.d4 d5 2.c4. White offers a pawn to gain central control.',
    lessonContent: {
      sections: [
        {
          title: 'The Idea',
          text: "White plays 1.d4 d5 2.c4, offering the c-pawn to lure Black's d5 pawn away from the center. This is not a true gambit — White can usually recover the pawn.",
          fen: 'rnbqkbnr/ppp1pppp/8/3p4/2PP4/8/PP2PPPP/RNBQKBNR b KQkq - 0 2',
        },
        {
          title: 'Accepted',
          text: 'After 2...dxc4, Black takes the pawn. White will recapture later while developing pieces. 3.Nf3 Nf6 4.e3 is a common continuation.',
          fen: 'rnbqkbnr/ppp1pppp/8/8/2pP4/8/PP2PPPP/RNBQKBNR w KQkq - 0 3',
        },
        {
          title: 'Declined',
          text: "2...e6 is the Queen's Gambit Declined. Black maintains the d5 pawn and builds a solid position, though the light-squared bishop is restricted.",
          fen: 'rnbqkbnr/ppp2ppp/4p3/3p4/2PP4/8/PP2PPPP/RNBQKBNR w KQkq - 0 3',
        },
      ],
    },
    positions: [
      {
        fen: 'rnbqkb1r/ppp1pppp/5n2/3P4/3P4/8/PP2PPPP/RNBQKBNR b KQkq - 0 3',
        description:
          'White has gained a central pawn majority. Find the best way to develop as Black.',
        difficulty: 2,
      },
      {
        fen: 'rnbqkb1r/ppp2ppp/4pn2/3p4/2PP4/5N2/PP2PPPP/RNBQKB1R w KQkq - 2 3',
        description:
          "Execute the Queen's Gambit plan as White — develop and pressure d5.",
        difficulty: 2,
      },
    ],
    ecoCodes: ['D06', 'D30', 'D35'],
  },
  {
    name: 'Sicilian Defense',
    category: 'opening' as const,
    difficulty: 3,
    description:
      'The most popular response to 1.e4. Black plays 1...c5, creating asymmetric positions and fighting for the d4 square.',
    lessonContent: {
      sections: [
        {
          title: 'Why c5?',
          text: 'After 1.e4 c5, Black fights for the d4 square without mirroring White. This creates imbalanced positions where both sides have winning chances.',
          fen: 'rnbqkbnr/pp1ppppp/8/2p5/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2',
        },
        {
          title: 'Open Sicilian',
          text: '2.Nf3 d6 3.d4 cxd4 4.Nxd4 is the Open Sicilian. White gets a central pawn majority; Black gets a queenside pawn majority and semi-open c-file.',
          fen: 'rnbqkbnr/pp2pppp/3p4/8/3NP3/8/PPP2PPP/RNBQKB1R b KQkq - 0 4',
        },
        {
          title: 'Najdorf Variation',
          text: '4...Nf6 5.Nc3 a6 is the Najdorf, the most theoretically complex opening. Black prepares ...e5 or ...b5 expansions.',
          fen: 'rnbqkb1r/1p2pppp/p2p1n2/8/3NP3/2N5/PPP2PPP/R1BQKB1R w KQkq - 0 6',
        },
      ],
    },
    positions: [
      {
        fen: 'rnbqkbnr/pp2pppp/3p4/8/3NP3/8/PPP2PPP/RNBQKB1R b KQkq - 0 4',
        description:
          'Develop your pieces as Black in the Open Sicilian. Aim for ...Nf6 and ...a6.',
        difficulty: 3,
      },
      {
        fen: 'r1bqkb1r/1p1npppp/p2p1n2/8/3NP3/2N1B3/PPP2PPP/R2QKB1R w KQkq - 2 7',
        description:
          "As White, build an attack against Black's king. Consider f3, Qd2, O-O-O.",
        difficulty: 3,
      },
    ],
    ecoCodes: ['B20', 'B90'],
  },
  {
    name: 'Italian Game',
    category: 'opening' as const,
    difficulty: 1,
    description:
      'A classical opening: 1.e4 e5 2.Nf3 Nc6 3.Bc4. White develops quickly and targets the f7 square.',
    lessonContent: {
      sections: [
        {
          title: 'Setup',
          text: "After 1.e4 e5 2.Nf3 Nc6 3.Bc4, White targets f7 — the weakest point in Black's position (only defended by the king).",
          fen: 'r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R b KQkq - 3 3',
        },
        {
          title: 'Giuoco Piano',
          text: '3...Bc5 leads to the Giuoco Piano ("Quiet Game"). Both sides develop pieces harmoniously. 4.c3 prepares d4.',
          fen: 'r1bqk1nr/pppp1ppp/2n5/2b1p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4',
        },
        {
          title: 'Two Knights Defense',
          text: '3...Nf6 is the Two Knights Defense. Black counterattacks immediately. 4.Ng5 targets f7, leading to sharp play.',
          fen: 'r1bqkb1r/pppp1ppp/2n2n2/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4',
        },
      ],
    },
    positions: [
      {
        fen: 'r1bqk1nr/pppp1ppp/2n5/2b1p3/2BPP3/5N2/PPP2PPP/RNBQK2R b KQkq - 0 4',
        description:
          "Black must decide how to handle White's central advance d4. Find the best response.",
        difficulty: 1,
      },
      {
        fen: 'r1bqkb1r/pppp1ppp/2n2n2/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4',
        description:
          'As White, choose between the aggressive 4.Ng5 or the solid 4.d3.',
        difficulty: 2,
      },
    ],
    ecoCodes: ['C50', 'C54'],
  },
  {
    name: 'French Defense',
    category: 'opening' as const,
    difficulty: 2,
    description:
      'A solid defense with 1.e4 e6. Black builds a strong pawn chain but must solve the problem of the light-squared bishop.',
    lessonContent: {
      sections: [
        {
          title: 'The Pawn Chain',
          text: 'After 1.e4 e6 2.d4 d5, Black establishes a pawn chain on e6-d5. This is very solid but restricts the c8 bishop.',
          fen: 'rnbqkbnr/ppp2ppp/4p3/3p4/3PP3/8/PPP2PPP/RNBQKBNR w KQkq - 0 3',
        },
        {
          title: 'Advance Variation',
          text: '3.e5 creates a locked center. Black will attack the chain with ...c5 and ...f6 to break through.',
          fen: 'rnbqkbnr/ppp2ppp/4p3/3pP3/3P4/8/PPP2PPP/RNBQKBNR b KQkq - 0 3',
        },
      ],
    },
    positions: [
      {
        fen: 'rnbqkbnr/pp3ppp/4p3/2ppP3/3P4/2N5/PPP2PPP/R1BQKBNR b KQkq - 1 4',
        description:
          "As Black, attack White's pawn chain. Consider ...Nc6, ...Qb6, and ...cxd4.",
        difficulty: 2,
      },
    ],
    ecoCodes: ['C00', 'C02'],
  },
  {
    name: "King's Indian Defense",
    category: 'opening' as const,
    difficulty: 4,
    description:
      'A hypermodern defense where Black allows White to build a pawn center, then counterattacks it with ...e5 or ...c5.',
    lessonContent: {
      sections: [
        {
          title: 'Setup',
          text: 'Black plays ...Nf6, ...g6, ...Bg7, ...O-O, then strikes with ...e5 or ...d6 + ...e5 later.',
          fen: 'rnbq1rk1/ppp1ppbp/3p1np1/8/2PPP3/2N2N2/PP3PPP/R1BQKB1R b KQ - 3 5',
        },
        {
          title: 'Classical Variation',
          text: 'After 5...O-O 6.Be2 e5, the position becomes a strategic battle. Black attacks on the kingside; White on the queenside.',
          fen: 'rnbq1rk1/ppp2pbp/3p1np1/4p3/2PPP3/2N2N2/PP2BPPP/R1BQK2R w KQ - 0 7',
        },
      ],
    },
    positions: [
      {
        fen: 'r1bq1rk1/ppp2pbp/2np1np1/4p3/2PPP3/2N1BN2/PP2BPPP/R2QK2R b KQ - 5 7',
        description:
          'Execute the kingside attack: ...Nh5, ...f5 is the main plan.',
        difficulty: 4,
      },
    ],
    ecoCodes: ['E60', 'E90'],
  },
  {
    name: 'Ruy Lopez',
    category: 'opening' as const,
    difficulty: 3,
    description:
      "One of the oldest and most respected openings. 1.e4 e5 2.Nf3 Nc6 3.Bb5 puts long-term pressure on Black's center.",
    lessonContent: {
      sections: [
        {
          title: 'The Pin',
          text: 'After 3.Bb5, White pins the knight that defends e5. The threat is not immediate but creates long-term pressure.',
          fen: 'r1bqkbnr/pppp1ppp/2n5/1B2p3/4P3/5N2/PPPP1PPP/RNBQK2R b KQkq - 3 3',
        },
        {
          title: 'Morphy Defense',
          text: '3...a6 4.Ba4 Nf6 5.O-O is the main line. Black develops naturally while questioning the bishop.',
          fen: 'r1bqkb1r/1ppp1ppp/p1n2n2/4p3/B3P3/5N2/PPPP1PPP/RNBQ1RK1 b kq - 5 5',
        },
      ],
    },
    positions: [
      {
        fen: 'r1bqk2r/2ppbppp/p1n2n2/1p2p3/4P3/1B3N2/PPPP1PPP/RNBQ1RK1 w kq - 2 7',
        description: 'As White, establish central control with d4 or c3+d4.',
        difficulty: 3,
      },
    ],
    ecoCodes: ['C60', 'C65', 'C80'],
  },
  {
    name: 'Caro-Kann Defense',
    category: 'opening' as const,
    difficulty: 2,
    description:
      'A solid opening with 1.e4 c6. Black prepares ...d5 with pawn support, avoiding the weak light-squared bishop problem of the French.',
    lessonContent: {
      sections: [
        {
          title: 'Idea',
          text: '1.e4 c6 2.d4 d5 — Black challenges e4 with ...d5 supported by ...c6. Unlike the French, the c8-bishop is not blocked.',
          fen: 'rnbqkbnr/pp2pppp/2p5/3p4/3PP3/8/PPP2PPP/RNBQKBNR w KQkq - 0 3',
        },
        {
          title: 'Main Line',
          text: '3.Nc3 dxe4 4.Nxe4 Bf5 — Black develops the bishop outside the pawn chain before playing ...e6.',
          fen: 'rn1qkbnr/pp2pppp/2p5/5b2/3PN3/8/PPP2PPP/R1BQKBNR w KQkq - 1 5',
        },
      ],
    },
    positions: [
      {
        fen: 'rn1qkbnr/pp2pppp/2p5/5b2/3PN3/8/PPP2PPP/R1BQKBNR w KQkq - 1 5',
        description:
          'As White, develop with Ng3 or Nf3 and build a kingside initiative.',
        difficulty: 2,
      },
    ],
    ecoCodes: ['B10', 'B15'],
  },
  {
    name: 'English Opening',
    category: 'opening' as const,
    difficulty: 3,
    description:
      'A flexible opening with 1.c4. White controls d5 and can transpose into many different structures.',
    lessonContent: {
      sections: [
        {
          title: 'Flexibility',
          text: '1.c4 is the English Opening. White controls d5 without committing to a pawn structure. It can transpose to 1.d4 openings or stay independent.',
          fen: 'rnbqkbnr/pppppppp/8/8/2P5/8/PP1PPPPP/RNBQKBNR b KQkq - 0 1',
        },
        {
          title: 'Symmetrical',
          text: '1...c5 leads to the Symmetrical English. Both sides fianchetto bishops and fight for the center indirectly.',
          fen: 'rnbqkbnr/pp1ppppp/8/2p5/2P5/8/PP1PPPPP/RNBQKBNR w KQkq - 0 2',
        },
      ],
    },
    positions: [
      {
        fen: 'rnbqk1nr/pp1pppbp/6p1/2p5/2P5/2N3P1/PP1PPP1P/R1BQKBNR w KQkq - 2 3',
        description:
          'Develop with Bg2, Nf3, and O-O. Control the long diagonal.',
        difficulty: 3,
      },
    ],
    ecoCodes: ['A10', 'A20'],
  },
  {
    name: 'Pirc Defense',
    category: 'opening' as const,
    difficulty: 3,
    description:
      'A hypermodern defense: 1.e4 d6 2.d4 Nf6 3.Nc3 g6. Black fianchettoes the bishop and counterattacks the center.',
    lessonContent: {
      sections: [
        {
          title: 'Setup',
          text: 'Black develops the dark-squared bishop to g7 and prepares to strike the center with ...e5 or ...c5.',
          fen: 'rnbqkb1r/ppp1pp1p/3p1np1/8/3PP3/2N5/PPP2PPP/R1BQKBNR w KQkq - 0 4',
        },
        {
          title: 'Austrian Attack',
          text: '4.f4 is the aggressive Austrian Attack. White builds a massive center; Black must counter quickly.',
          fen: 'rnbqkb1r/ppp1pp1p/3p1np1/8/3PPP2/2N5/PPP3PP/R1BQKBNR b KQkq - 0 4',
        },
      ],
    },
    positions: [
      {
        fen: 'rnbq1rk1/ppp1ppbp/3p1np1/8/3PPP2/2N2N2/PPP3PP/R1BQKB1R b KQ - 4 5',
        description: "As Black, undermine White's center with ...c5 or ...e5.",
        difficulty: 3,
      },
    ],
    ecoCodes: ['B07', 'B09'],
  },
  {
    name: 'Dutch Defense',
    category: 'opening' as const,
    difficulty: 3,
    description:
      'An aggressive defense with 1.d4 f5. Black immediately fights for the e4 square and aims for a kingside attack.',
    lessonContent: {
      sections: [
        {
          title: 'Idea',
          text: '1.d4 f5 — Black seizes control of e4 and prepares a kingside attack. The drawback is king safety.',
          fen: 'rnbqkbnr/ppppp1pp/8/5p2/3P4/8/PPP1PPPP/RNBQKBNR w KQkq - 0 2',
        },
        {
          title: 'Stonewall',
          text: 'The Stonewall setup (...d5, ...e6, ...f5, ...c6) creates an impregnable center but the dark squares become weak.',
          fen: 'rnbqkb1r/pp4pp/4pn2/2pp1p2/3P4/5NP1/PPP1PPBP/RNBQK2R w KQkq - 0 5',
        },
      ],
    },
    positions: [
      {
        fen: 'rnbqkb1r/pp4pp/4pn2/2pp1p2/3P4/5NP1/PPP1PPBP/RNBQK2R w KQkq - 0 5',
        description:
          'As White, exploit the weak dark squares and the e5 outpost.',
        difficulty: 3,
      },
    ],
    ecoCodes: ['A80', 'A85'],
  },
  {
    name: 'Scandinavian Defense',
    category: 'opening' as const,
    difficulty: 1,
    description:
      'A direct opening with 1.e4 d5. Black immediately challenges the e4 pawn, leading to open positions.',
    lessonContent: {
      sections: [
        {
          title: 'Idea',
          text: '1.e4 d5 2.exd5 Qxd5 3.Nc3 — Black develops the queen early but wastes tempo when the queen is attacked.',
          fen: 'rnb1kbnr/ppp1pppp/8/3q4/8/2N5/PPPP1PPP/R1BQKBNR b KQkq - 1 3',
        },
        {
          title: 'Qa5 vs Qd6',
          text: 'Black usually retreats to a5 (keeping pressure on d2) or d6 (centralizing). Both are playable.',
          fen: 'rnb1kbnr/ppp1pppp/8/q7/8/2N5/PPPP1PPP/R1BQKBNR w KQkq - 2 4',
        },
      ],
    },
    positions: [
      {
        fen: 'rnb1kbnr/ppp1pppp/8/q7/3P4/2N5/PPP2PPP/R1BQKBNR b KQkq - 0 4',
        description:
          'As Black, develop rapidly: ...Nf6, ...Bf5, ...e6, ...Bb4 or ...Be7.',
        difficulty: 1,
      },
    ],
    ecoCodes: ['B01'],
  },
  {
    name: "Alekhine's Defense",
    category: 'opening' as const,
    difficulty: 3,
    description:
      'A provocative defense: 1.e4 Nf6. Black invites White to advance pawns and then attacks the overextended center.',
    lessonContent: {
      sections: [
        {
          title: 'Provocation',
          text: '1.e4 Nf6 provokes 2.e5 Nd5 3.d4 d6 — White has a big center but Black will undermine it.',
          fen: 'rnbqkb1r/pppppppp/8/3nP3/3P4/8/PPP2PPP/RNBQKBNR b KQkq - 0 3',
        },
        {
          title: 'Four Pawns Attack',
          text: "2.e5 Nd5 3.d4 d6 4.c4 Nb6 5.f4 is the aggressive Four Pawns Attack. White's center looks imposing but is vulnerable.",
          fen: 'rnbqkb1r/ppp1pppp/1n1p4/4P3/2PP1P2/8/PP4PP/RNBQKBNR b KQkq - 0 5',
        },
      ],
    },
    positions: [
      {
        fen: 'rnbqkb1r/ppp1pppp/1n1p4/4P3/2PP1P2/8/PP4PP/RNBQKBNR b KQkq - 0 5',
        description:
          'As Black, attack the overextended center with ...dxe5, ...Bf5, ...e6.',
        difficulty: 3,
      },
    ],
    ecoCodes: ['B02', 'B03'],
  },
  {
    name: 'Nimzo-Indian Defense',
    category: 'opening' as const,
    difficulty: 4,
    description:
      'An elite defense: 1.d4 Nf6 2.c4 e6 3.Nc3 Bb4. Black pins the knight and fights for control of e4.',
    lessonContent: {
      sections: [
        {
          title: 'The Pin',
          text: '3...Bb4 pins the c3 knight, preventing it from controlling e4. Black aims to dominate the light squares.',
          fen: 'rnbqk2r/pppp1ppp/4pn2/8/1bPP4/2N5/PP2PPPP/R1BQKBNR w KQkq - 2 4',
        },
        {
          title: 'Doubled Pawns',
          text: 'If White plays a3, Black may exchange on c3, giving White doubled pawns. This structural weakness compensates for the bishop pair.',
          fen: 'rnbqk2r/pppp1ppp/4pn2/8/2PP4/P1P5/4PPPP/R1BQKBNR b KQkq - 0 5',
        },
      ],
    },
    positions: [
      {
        fen: 'rnbqk2r/pppp1ppp/4pn2/8/1bPP4/2N5/PP2PPPP/R1BQKBNR w KQkq - 2 4',
        description:
          'As White, choose a system: 4.e3 (Rubinstein), 4.Qc2, or 4.f3 (Kmoch).',
        difficulty: 4,
      },
    ],
    ecoCodes: ['E20', 'E40'],
  },
  {
    name: 'Slav Defense',
    category: 'opening' as const,
    difficulty: 2,
    description:
      "A solid response to the Queen's Gambit: 1.d4 d5 2.c4 c6. Black supports d5 while keeping the light bishop free.",
    lessonContent: {
      sections: [
        {
          title: 'Idea',
          text: '2...c6 supports d5 without blocking the c8 bishop (unlike the QGD with ...e6). Black can develop ...Bf5 before ...e6.',
          fen: 'rnbqkbnr/pp2pppp/2p5/3p4/2PP4/8/PP2PPPP/RNBQKBNR w KQkq - 0 3',
        },
        {
          title: 'Main Line',
          text: '3.Nf3 Nf6 4.Nc3 dxc4 — Black takes the pawn and develops the bishop before recapturing.',
          fen: 'rnbqkb1r/pp2pppp/2p2n2/8/2pP4/2N2N2/PP2PPPP/R1BQKB1R w KQkq - 0 5',
        },
      ],
    },
    positions: [
      {
        fen: 'rn1qkb1r/pp2pppp/2p2n2/5b2/2pP4/2N2N2/PP2PPPP/R1BQKB1R w KQkq - 2 5',
        description:
          'As White, recover the c4 pawn and build a development advantage.',
        difficulty: 2,
      },
    ],
    ecoCodes: ['D10', 'D15'],
  },
  {
    name: 'London System',
    category: 'opening' as const,
    difficulty: 1,
    description:
      "A beginner-friendly system: 1.d4, 2.Bf4, 3.e3, 4.Nf3. White plays the same setup regardless of Black's response.",
    lessonContent: {
      sections: [
        {
          title: 'The System',
          text: 'White develops Bf4, e3, Nf3, Bd3, O-O, and c3. This setup works against almost anything Black plays.',
          fen: 'rnbqkb1r/ppp1pppp/5n2/3p4/3P1B2/4P3/PPP2PPP/RN1QKBNR b KQkq - 0 3',
        },
        {
          title: 'Pyramid',
          text: 'White aims for a solid pyramid: pawns on d4, e3, c3. Knights on f3 and d2. Bishop on d3. Very hard to break down.',
          fen: 'rnbqkb1r/ppp1pppp/5n2/3p4/3P1B2/2P1PN2/PP3PPP/RN1QKB1R b KQkq - 0 4',
        },
      ],
    },
    positions: [
      {
        fen: 'rnbqkb1r/pp2pppp/5n2/2pp4/3P1B2/4PN2/PPP2PPP/RN1QKB1R w KQkq - 0 4',
        description:
          'As White, continue with c3, Bd3, Nbd2, O-O. Build a fortress.',
        difficulty: 1,
      },
    ],
    ecoCodes: ['D00'],
  },

  // ===== TACTICS (13) =====
  {
    name: 'Fork',
    category: 'tactical' as const,
    difficulty: 1,
    description:
      'A tactic where a single piece attacks two or more enemy pieces simultaneously. Knights are the best forking pieces.',
    lessonContent: {
      sections: [
        {
          title: 'Knight Fork',
          text: 'Knights are ideal forking pieces because they attack in an L-shape and cannot be blocked. A royal fork attacks both king and queen.',
          fen: '4k3/8/8/8/3N4/8/8/4K3 w - - 0 1',
        },
        {
          title: 'Example',
          text: 'After Nf5+, the knight forks the king and queen. Black must move the king, losing the queen.',
          fen: 'r1bqk2r/pppp1ppp/2n5/2b1N3/4n3/8/PPPPQPPP/RNB1KB1R w KQkq - 0 1',
        },
        {
          title: 'Queen Fork',
          text: 'Queens can also fork effectively, as they attack in all directions. Look for undefended pieces on the same rank, file, or diagonal.',
          fen: '4k3/8/8/8/8/5Q2/8/4K3 w - - 0 1',
        },
      ],
    },
    positions: [
      {
        fen: 'r2qkb1r/ppp2ppp/2n1bn2/3pp3/4P3/1N3N2/PPPP1PPP/R1BQKB1R w KQkq - 4 5',
        description: 'Find a knight fork that wins material.',
        difficulty: 1,
      },
      {
        fen: 'r1bqk2r/pppp1ppp/2n2n2/4p3/1bB1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4',
        description: 'Find a way to create a fork threat.',
        difficulty: 2,
      },
    ],
    ecoCodes: [],
  },
  {
    name: 'Pin',
    category: 'tactical' as const,
    difficulty: 2,
    description:
      'A tactic where a piece cannot move because it would expose a more valuable piece behind it to attack.',
    lessonContent: {
      sections: [
        {
          title: 'Absolute Pin',
          text: 'An absolute pin is against the king — the pinned piece cannot legally move. Rooks, bishops, and queens can create pins.',
          fen: 'rnbqk2r/pppp1ppp/4pn2/8/1bPP4/2N5/PP2PPPP/R1BQKBNR w KQkq - 2 4',
        },
        {
          title: 'Relative Pin',
          text: 'A relative pin is against a valuable piece (not king). The pinned piece CAN move, but it would lose material.',
          fen: 'r1bqkbnr/pppppppp/2n5/1B6/4P3/8/PPPP1PPP/RNBQK1NR b KQkq - 3 3',
        },
      ],
    },
    positions: [
      {
        fen: 'rn1qkbnr/ppp1pppp/8/3p4/4P1b1/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3',
        description:
          'The bishop pins the knight to the queen. Find the best way to exploit this.',
        difficulty: 2,
      },
      {
        fen: 'r1bqk1nr/pppp1ppp/2n5/1Bb1p3/4P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4',
        description: 'Create a pin on the c6 knight and exploit it.',
        difficulty: 2,
      },
    ],
    ecoCodes: [],
  },
  {
    name: 'Skewer',
    category: 'tactical' as const,
    difficulty: 2,
    description:
      'An attack on a valuable piece that forces it to move, exposing a less valuable piece behind it to capture.',
    lessonContent: {
      sections: [
        {
          title: 'Skewer vs Pin',
          text: 'A skewer is the reverse of a pin — the more valuable piece is in front and must move, exposing the piece behind.',
          fen: '4k3/8/8/8/8/8/4K3/4R3 w - - 0 1',
        },
        {
          title: 'Example',
          text: 'A rook on e1 checks the king. When the king moves, the rook captures the rook on e8.',
          fen: '4r1k1/8/8/8/8/8/8/4R1K1 w - - 0 1',
        },
      ],
    },
    positions: [
      {
        fen: '6k1/5p1p/6p1/8/8/8/r4PPP/4R1K1 w - - 0 1',
        description: 'Find the skewer that wins the rook.',
        difficulty: 2,
      },
    ],
    ecoCodes: [],
  },
  {
    name: 'Discovered Attack',
    category: 'tactical' as const,
    difficulty: 3,
    description:
      'Moving one piece reveals an attack by another piece behind it. Discovered checks are especially powerful.',
    lessonContent: {
      sections: [
        {
          title: 'Concept',
          text: 'When a piece moves, it can "discover" an attack from a piece behind it. The moving piece can attack one target while the revealed piece attacks another.',
          fen: '4k3/8/8/4B3/3N4/8/8/4K3 w - - 0 1',
        },
        {
          title: 'Discovered Check',
          text: 'A discovered check is when the revealed attack is a check. The moving piece is essentially "free" to go anywhere since the opponent must deal with check.',
          fen: 'r2qk2r/ppp2ppp/2n1bn2/3Np3/2B1P1b1/8/PPPP1PPP/RNBQK2R w KQkq - 0 6',
        },
      ],
    },
    positions: [
      {
        fen: 'r1bqkb1r/pppp1ppp/2n2n2/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4',
        description: 'Find a way to set up a discovered attack.',
        difficulty: 3,
      },
    ],
    ecoCodes: [],
  },
  {
    name: 'Double Attack',
    category: 'tactical' as const,
    difficulty: 1,
    description:
      'Attacking two targets at once, forcing the opponent to choose which one to save. Queens excel at double attacks.',
    lessonContent: {
      sections: [
        {
          title: 'Concept',
          text: 'Unlike a fork (one piece attacking two), a double attack can involve a single move threatening two different things.',
          fen: '4k3/8/8/8/8/3Q4/8/4K3 w - - 0 1',
        },
        {
          title: 'Example',
          text: 'Qa4+ attacks the king AND the rook on a8. Black saves the king but loses the rook.',
          fen: 'r3k3/8/8/8/Q7/8/8/4K3 w - - 0 1',
        },
      ],
    },
    positions: [
      {
        fen: 'r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3',
        description: 'Find a move that creates two threats simultaneously.',
        difficulty: 1,
      },
    ],
    ecoCodes: [],
  },
  {
    name: 'Back Rank Mate',
    category: 'tactical' as const,
    difficulty: 2,
    description:
      'A checkmate delivered on the back rank (1st or 8th) when the king is trapped by its own pawns.',
    lessonContent: {
      sections: [
        {
          title: 'Pattern',
          text: 'The king is on g8 with pawns on f7, g7, h7. A rook or queen on the 8th rank delivers checkmate since the king has no escape squares.',
          fen: '6k1/5ppp/8/8/8/8/5PPP/4R1K1 w - - 0 1',
        },
        {
          title: 'Prevention',
          text: 'Create a "luft" (breathing hole) by playing h3/h6. This gives the king an escape square on h2/h7.',
          fen: '2r3k1/5ppp/8/8/8/8/5PPP/4R1K1 w - - 0 1',
        },
      ],
    },
    positions: [
      {
        fen: '2r3k1/5ppp/8/8/8/8/5PPP/4R1K1 w - - 0 1',
        description: 'Deliver back rank mate or find the winning sequence.',
        difficulty: 2,
      },
      {
        fen: '6k1/5ppp/8/8/8/4r3/5PPP/3R2K1 w - - 0 1',
        description: 'Defend against the back rank mate threat.',
        difficulty: 1,
      },
    ],
    ecoCodes: [],
  },
  {
    name: 'Zwischenzug',
    category: 'tactical' as const,
    difficulty: 4,
    description:
      'An "in-between" move. Instead of the expected recapture, you play a surprising intermediate move first.',
    lessonContent: {
      sections: [
        {
          title: 'Concept',
          text: 'When your opponent expects a recapture, you play a check, threat, or other forcing move first, then recapture with advantage.',
          fen: 'r1bqkbnr/pppppppp/2n5/8/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 1 2',
        },
        {
          title: 'Example',
          text: 'Instead of recapturing immediately, you play a check first. The opponent must deal with check, then you recapture with an extra tempo.',
          fen: 'r1bqk2r/pppp1ppp/2n2n2/2b1p3/2BPP3/5N2/PPP2PPP/RNBQK2R w KQkq - 0 5',
        },
      ],
    },
    positions: [
      {
        fen: 'r1bqk2r/pppp1ppp/2n2n2/2b1N3/2B1P3/8/PPPP1PPP/RNBQK2R b KQkq - 0 5',
        description: 'Find the zwischenzug before recapturing.',
        difficulty: 4,
      },
    ],
    ecoCodes: [],
  },
  {
    name: 'Deflection',
    category: 'tactical' as const,
    difficulty: 3,
    description:
      'Forcing a defending piece away from its defensive duty, leaving the target it was protecting vulnerable.',
    lessonContent: {
      sections: [
        {
          title: 'Concept',
          text: 'A defender is overworked or can be lured away. By attacking it or offering a sacrifice, you force it off its key square.',
          fen: '6k1/5p1p/6p1/8/8/8/5PPP/4R1K1 w - - 0 1',
        },
        {
          title: 'Example',
          text: 'A queen sacrifice can deflect a key defender, opening a line for checkmate.',
          fen: 'r4rk1/ppq2ppp/2p1bn2/8/3NP3/6P1/PPP2PBP/R2Q1RK1 w - - 0 1',
        },
      ],
    },
    positions: [
      {
        fen: 'r4rk1/ppq2ppp/2p1bn2/8/3NP3/6P1/PPP2PBP/R2Q1RK1 w - - 0 1',
        description: 'Find the deflection that wins material.',
        difficulty: 3,
      },
    ],
    ecoCodes: [],
  },
  {
    name: 'Decoy',
    category: 'tactical' as const,
    difficulty: 3,
    description:
      'Luring an enemy piece to a specific square where it becomes vulnerable to a tactic.',
    lessonContent: {
      sections: [
        {
          title: 'Concept',
          text: 'You sacrifice material to lure a piece to a square where it can be forked, pinned, or mated.',
          fen: 'r1bqk2r/pppp1ppp/2n2n2/2b1p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4',
        },
      ],
    },
    positions: [
      {
        fen: 'r1b1k2r/ppppqppp/2n2n2/2b1p3/2B1P3/3P1N2/PPP2PPP/RNBQK2R w KQkq - 0 5',
        description: 'Lure the enemy piece to a vulnerable square.',
        difficulty: 3,
      },
    ],
    ecoCodes: [],
  },
  {
    name: 'Overloading',
    category: 'tactical' as const,
    difficulty: 3,
    description:
      'Exploiting a piece that has too many defensive responsibilities. When it fulfills one duty, it fails at another.',
    lessonContent: {
      sections: [
        {
          title: 'Concept',
          text: 'If one piece is defending two things, you attack both. The defender can only save one.',
          fen: '3r2k1/5ppp/8/8/8/8/5PPP/3RR1K1 w - - 0 1',
        },
      ],
    },
    positions: [
      {
        fen: '3r2k1/5ppp/8/8/8/8/q4PPP/3RR1K1 w - - 0 1',
        description:
          'The queen is overloaded defending two things. Exploit it.',
        difficulty: 3,
      },
    ],
    ecoCodes: [],
  },
  {
    name: 'X-Ray Attack',
    category: 'tactical' as const,
    difficulty: 4,
    description:
      'An attack that works through another piece, similar to an X-ray seeing through objects.',
    lessonContent: {
      sections: [
        {
          title: 'Concept',
          text: 'A long-range piece (rook, bishop, queen) attacks through an intervening piece. If that piece moves, the X-ray attack becomes direct.',
          fen: '4k3/8/8/8/4R3/8/8/4K2r w - - 0 1',
        },
      ],
    },
    positions: [
      {
        fen: '4k3/4r3/8/8/4R3/8/8/4K3 w - - 0 1',
        description: 'Use the X-ray to win the rook.',
        difficulty: 4,
      },
    ],
    ecoCodes: [],
  },
  {
    name: 'Interference',
    category: 'tactical' as const,
    difficulty: 4,
    description:
      'Placing a piece on a square that disrupts the coordination between two enemy pieces.',
    lessonContent: {
      sections: [
        {
          title: 'Concept',
          text: 'By placing a piece between two coordinating enemy pieces, you break their connection. This can disrupt a defense or block a line.',
          fen: 'r3k2r/ppp2ppp/2n1bn2/3qp3/3P4/2N1BN2/PPP2PPP/R2QK2R w KQkq - 0 7',
        },
      ],
    },
    positions: [
      {
        fen: 'r3k2r/ppp2ppp/2n1bn2/3qp3/3P4/2N1BN2/PPP2PPP/R2QK2R w KQkq - 0 7',
        description:
          "Find a move that interferes with Black's piece coordination.",
        difficulty: 4,
      },
    ],
    ecoCodes: [],
  },
  {
    name: 'Removing the Defender',
    category: 'tactical' as const,
    difficulty: 2,
    description:
      'Capturing or chasing away a piece that defends a key square or another piece.',
    lessonContent: {
      sections: [
        {
          title: 'Concept',
          text: 'If a piece defends something important, remove it! Capture it, exchange it, or drive it away. The target becomes vulnerable.',
          fen: 'r1bqk2r/pppp1ppp/2n2n2/2b1p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4',
        },
        {
          title: 'Exchange',
          text: 'Sometimes exchanging a defender (even at equal material) wins because the recapturing piece leaves another piece undefended.',
          fen: 'r1bqk2r/pppp1ppp/2n2n2/2b1p3/2B1P3/2N2N2/PPPP1PPP/R1BQK2R w KQkq - 4 5',
        },
      ],
    },
    positions: [
      {
        fen: 'r1bqk2r/pppp1ppp/2n2n2/2b1p3/2B1P3/2N2N2/PPPP1PPP/R1BQK2R w KQkq - 4 5',
        description:
          'Remove the defender of a key square and exploit the weakness.',
        difficulty: 2,
      },
    ],
    ecoCodes: [],
  },

  // ===== MIDGAME (12) =====
  {
    name: 'Pawn Structure',
    category: 'midgame' as const,
    difficulty: 3,
    description:
      'Understanding pawn formations: isolated, doubled, backward, and passed pawns. Pawns determine the character of the position.',
    lessonContent: {
      sections: [
        {
          title: 'Isolated Pawn',
          text: "An isolated pawn has no friendly pawns on adjacent files. It's a weakness that must be defended by pieces, but the squares around it can be active.",
          fen: 'r1bqkbnr/pp2pppp/2n5/3p4/3P4/5N2/PPP2PPP/RNBQKB1R w KQkq - 0 4',
        },
        {
          title: 'Doubled Pawns',
          text: "Two pawns on the same file are usually a weakness. They can't protect each other and limit mobility.",
          fen: 'r1bqkb1r/pppp1ppp/2n2n2/4p3/2B1P3/2PP4/P4PPP/RNBQK1NR b KQkq - 0 5',
        },
        {
          title: 'Passed Pawn',
          text: 'A pawn with no enemy pawns to block or capture it on its path. Passed pawns must be pushed — they can become queens!',
          fen: '4k3/8/8/3P4/8/8/8/4K3 w - - 0 1',
        },
      ],
    },
    positions: [
      {
        fen: 'r1bqkb1r/pp3ppp/2n1pn2/3p4/3P4/2N2N2/PPP2PPP/R1BQKB1R w KQkq - 0 6',
        description:
          'White has an isolated queen pawn. Use it as a battering ram with d5.',
        difficulty: 3,
      },
    ],
    ecoCodes: [],
  },
  {
    name: 'Outpost',
    category: 'midgame' as const,
    difficulty: 3,
    description:
      'A square in enemy territory protected by a pawn where a piece (especially a knight) becomes very powerful.',
    lessonContent: {
      sections: [
        {
          title: 'Concept',
          text: 'An outpost is a square that cannot be attacked by enemy pawns. A knight on an outpost in the center or near the enemy king is devastating.',
          fen: 'r1bqkb1r/pp3ppp/2n1pn2/3pN3/3P4/2N5/PPP2PPP/R1BQKB1R b KQkq - 3 6',
        },
        {
          title: 'Creating Outposts',
          text: 'You create outposts by trading or fixing enemy pawns. Once a pawn leaves a file, it creates holes on the squares it used to control.',
          fen: 'r1bqkbnr/pp3ppp/4p3/2ppP3/3P4/2N5/PPP2PPP/R1BQKBNR b KQkq - 0 4',
        },
      ],
    },
    positions: [
      {
        fen: 'r1bqkb1r/pp3ppp/2n1pn2/3pN3/3P4/2N5/PPP2PPP/R1BQKB1R b KQkq - 3 6',
        description:
          'The knight on e5 is a powerful outpost. Maintain it and build an attack.',
        difficulty: 3,
      },
    ],
    ecoCodes: [],
  },
  {
    name: 'Prophylaxis',
    category: 'midgame' as const,
    difficulty: 4,
    description:
      'Preventing your opponent\'s plans before they execute them. Ask "What does my opponent want?" before each move.',
    lessonContent: {
      sections: [
        {
          title: 'Concept',
          text: 'Prophylaxis means prevention. Before improving your own position, consider what your opponent wants to do and stop it.',
          fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
        },
        {
          title: "Petrosian's Style",
          text: "Tigran Petrosian was the master of prophylaxis. He would prevent all of his opponent's plans, leaving them with nothing to do.",
          fen: 'r1bq1rk1/pp3ppp/2n1pn2/2pp4/1bPP4/2NBPN2/PP3PPP/R1BQ1RK1 w - - 0 8',
        },
      ],
    },
    positions: [
      {
        fen: 'r1bq1rk1/pp3ppp/2n1pn2/2pp4/1bPP4/2NBPN2/PP3PPP/R1BQ1RK1 w - - 0 8',
        description:
          "Identify Black's plans and prevent them with a prophylactic move.",
        difficulty: 4,
      },
    ],
    ecoCodes: [],
  },
  {
    name: 'Piece Activity',
    category: 'midgame' as const,
    difficulty: 2,
    description:
      "Active pieces control more squares and create more threats. Every move should improve a piece's activity.",
    lessonContent: {
      sections: [
        {
          title: 'Active vs Passive',
          text: 'An active rook on an open file controls more squares than a rook stuck behind its own pawns. Always seek to activate your worst piece.',
          fen: 'r4rk1/pppq1ppp/2n1pn2/3p4/3P4/2NBPN2/PPP2PPP/R2Q1RK1 w - - 0 8',
        },
      ],
    },
    positions: [
      {
        fen: 'r4rk1/pppq1ppp/2n1pn2/3p4/3P4/2NBPN2/PPP2PPP/R2Q1RK1 w - - 0 8',
        description: 'Activate your rooks by finding open files.',
        difficulty: 2,
      },
    ],
    ecoCodes: [],
  },
  {
    name: 'Weak Squares',
    category: 'midgame' as const,
    difficulty: 3,
    description:
      'Squares that can no longer be protected by pawns become permanent weaknesses. Pieces can occupy these squares.',
    lessonContent: {
      sections: [
        {
          title: 'Holes',
          text: 'When a pawn advances, it leaves behind holes — squares it can never protect again. e.g., after ...f5, the e6 and g6 squares become weak.',
          fen: 'rnbqkbnr/ppppp1pp/8/5p2/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2',
        },
      ],
    },
    positions: [
      {
        fen: 'rnbqkbnr/ppppp1pp/8/5p2/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2',
        description: "Exploit the weak squares created by Black's f5.",
        difficulty: 3,
      },
    ],
    ecoCodes: [],
  },
  {
    name: 'Open Files',
    category: 'midgame' as const,
    difficulty: 2,
    description:
      'Files with no pawns are highways for rooks and queens. Controlling open files gives a major positional advantage.',
    lessonContent: {
      sections: [
        {
          title: 'Rook on Open File',
          text: 'A rook on an open file controls the entire file. Doubling rooks on an open file is even stronger — the second rook supports the first.',
          fen: 'r4rk1/ppq2ppp/2p1pn2/8/3P4/2N2N2/PPP2PPP/R2QR1K1 w - - 0 10',
        },
        {
          title: 'Semi-Open File',
          text: "A file with only opponent's pawns is semi-open. Your rook can pressure the enemy pawn on that file.",
          fen: 'r4rk1/pp3ppp/2p1pn2/8/3Pq3/2N2N2/PPP2PPP/R2QR1K1 w - - 0 10',
        },
      ],
    },
    positions: [
      {
        fen: 'r4rk1/ppq2ppp/2p1pn2/8/3P4/2N2N2/PPP2PPP/R2QR1K1 w - - 0 10',
        description: 'Seize the open e-file with your rooks.',
        difficulty: 2,
      },
    ],
    ecoCodes: [],
  },
  {
    name: 'Bishop Pair Advantage',
    category: 'midgame' as const,
    difficulty: 3,
    description:
      'Two bishops working together are stronger than bishop + knight in open positions. They control diagonals of both colors.',
    lessonContent: {
      sections: [
        {
          title: 'Open Positions',
          text: 'The bishop pair shines in open positions with pawns on both sides of the board. They can control long diagonals and coordinate attacks.',
          fen: 'r1bqk2r/ppp2ppp/2n1pn2/3p4/2PP4/2N2N2/PP2BPPP/R1BQK2R b KQkq - 0 6',
        },
      ],
    },
    positions: [
      {
        fen: 'r1bqk2r/ppp2ppp/2n1pn2/3p4/2PP4/2N2N2/PP2BPPP/R1BQK2R b KQkq - 0 6',
        description: 'Use the bishop pair to dominate the board.',
        difficulty: 3,
      },
    ],
    ecoCodes: [],
  },
  {
    name: 'Space Advantage',
    category: 'midgame' as const,
    difficulty: 3,
    description:
      "Controlling more squares on the board restricts your opponent's pieces and gives you more room to maneuver.",
    lessonContent: {
      sections: [
        {
          title: 'Concept',
          text: "Space is measured by how far your pawns have advanced. More space = more room for your pieces, less room for opponent's.",
          fen: 'rnbqkbnr/ppp2ppp/4p3/3pP3/3P4/8/PPP2PPP/RNBQKBNR b KQkq - 0 3',
        },
      ],
    },
    positions: [
      {
        fen: 'rnbqkbnr/ppp2ppp/4p3/3pP3/3P4/2N5/PPP2PPP/R1BQKBNR b KQkq - 1 3',
        description:
          "White has a space advantage with e5. Use it to restrict Black's pieces.",
        difficulty: 3,
      },
    ],
    ecoCodes: [],
  },
  {
    name: 'Minority Attack',
    category: 'midgame' as const,
    difficulty: 4,
    description:
      "Advancing a minority of pawns against a majority to create weaknesses in the opponent's pawn structure.",
    lessonContent: {
      sections: [
        {
          title: 'Concept',
          text: "In the Queen's Gambit, White often has 2 queenside pawns vs Black's 3. By pushing b4-b5, White creates weaknesses in Black's structure.",
          fen: 'r1bq1rk1/pp3ppp/2n1pn2/2pp4/3P4/2N1PN2/PP3PPP/R1BQ1RK1 w - - 0 8',
        },
      ],
    },
    positions: [
      {
        fen: 'r1bq1rk1/pp3ppp/2n1pn2/2pp4/3P4/2N1PN2/PP3PPP/R1BQ1RK1 w - - 0 8',
        description: 'Execute the minority attack with b4-b5.',
        difficulty: 4,
      },
    ],
    ecoCodes: [],
  },
  {
    name: 'Exchange Sacrifice',
    category: 'midgame' as const,
    difficulty: 5,
    description:
      'Giving up a rook for a minor piece to gain positional compensation: better pawn structure, piece activity, or attack.',
    lessonContent: {
      sections: [
        {
          title: 'When to Sacrifice',
          text: 'Exchange sacrifices work when: you eliminate a key defender, gain a strong outpost, create connected passed pawns, or gain a crushing attack.',
          fen: 'r1bq1rk1/ppp2ppp/2n1pn2/3p4/3P4/2NBPN2/PPP2PPP/R1BQ1RK1 w - - 0 8',
        },
      ],
    },
    positions: [
      {
        fen: 'r1bq1rk1/ppp2ppp/2n1pn2/3p4/3P4/2NBPN2/PPP2PPP/R1BQ1RK1 w - - 0 8',
        description: 'Consider an exchange sacrifice to improve your position.',
        difficulty: 5,
      },
    ],
    ecoCodes: [],
  },
  {
    name: 'King Safety',
    category: 'midgame' as const,
    difficulty: 2,
    description:
      'A safe king is essential. Weakened pawn shields, open files near the king, and uncastled kings are all dangers.',
    lessonContent: {
      sections: [
        {
          title: 'Pawn Shield',
          text: 'Keep pawns in front of your king! Moving f/g/h pawns weakens the king position. Only push them if you have a specific reason.',
          fen: 'r1bq1rk1/pppn1ppp/4pn2/3p4/3P4/2N1PN2/PPP2PPP/R1BQKB1R w KQ - 4 6',
        },
        {
          title: 'Opposite Castling',
          text: 'When kings castle on opposite sides, both players race to attack. Open files toward the enemy king are critical.',
          fen: 'r3kb1r/pppqpppp/2n2n2/3p4/3P1Bb1/2N1PN2/PPP2PPP/R2QKB1R w KQkq - 4 5',
        },
      ],
    },
    positions: [
      {
        fen: 'r3kb1r/pppqpppp/2n2n2/3p4/3P1Bb1/2N1PN2/PPP2PPP/R2QKB1R w KQkq - 4 5',
        description:
          'Castle quickly and prepare an attack if the opponent delays castling.',
        difficulty: 2,
      },
    ],
    ecoCodes: [],
  },
  {
    name: 'Initiative',
    category: 'midgame' as const,
    difficulty: 3,
    description:
      'Having the initiative means your opponent is reacting to your threats rather than creating their own. Maintain pressure.',
    lessonContent: {
      sections: [
        {
          title: 'Concept',
          text: 'The player with initiative dictates the game. Create threats that force responses, keeping your opponent on the defensive.',
          fen: 'r1bqkb1r/pppp1ppp/2n2n2/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4',
        },
      ],
    },
    positions: [
      {
        fen: 'r1bqkb1r/pppp1ppp/2n2n2/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4',
        description: 'Maintain the initiative with active developing moves.',
        difficulty: 3,
      },
    ],
    ecoCodes: [],
  },

  // ===== ENDGAME (12) =====
  {
    name: 'King and Pawn Endgame',
    category: 'endgame' as const,
    difficulty: 2,
    description:
      'The most fundamental endgame. King activity and pawn promotion are everything.',
    lessonContent: {
      sections: [
        {
          title: 'King Activity',
          text: 'In the endgame, the king becomes a fighting piece. Centralize it immediately — a king on e4 is worth more than a knight.',
          fen: '8/8/8/4k3/8/8/4P3/4K3 w - - 0 1',
        },
        {
          title: 'Key Squares',
          text: 'For a pawn on e4, the key squares are d6, e6, f6. If your king reaches one of these squares, the pawn promotes.',
          fen: '8/8/4K3/8/4P3/8/8/4k3 w - - 0 1',
        },
        {
          title: 'Opposition',
          text: 'When kings face each other with one square between them, the player NOT to move has the opposition — a key advantage.',
          fen: '8/4k3/8/4K3/4P3/8/8/8 w - - 0 1',
        },
      ],
    },
    positions: [
      {
        fen: '8/8/8/8/4Pk2/8/8/4K3 w - - 0 1',
        description:
          'Win this King and Pawn endgame. Use opposition to promote.',
        difficulty: 2,
      },
      {
        fen: '8/8/4k3/8/4PK2/8/8/8 w - - 0 1',
        description: 'Find the winning plan. Key squares are d6, e6, f6.',
        difficulty: 2,
      },
    ],
    ecoCodes: [],
  },
  {
    name: 'Rook Endgame Basics',
    category: 'endgame' as const,
    difficulty: 3,
    description:
      'Rook endgames are the most common. Active rook placement, 7th rank control, and cutting off the king are key concepts.',
    lessonContent: {
      sections: [
        {
          title: 'Active Rook',
          text: "Place your rook behind passed pawns (yours or your opponent's). The rook gains space as the pawn advances.",
          fen: '8/8/8/3Pk3/8/8/8/R3K3 w - - 0 1',
        },
        {
          title: '7th Rank',
          text: 'A rook on the 7th rank attacks pawns from behind and confines the enemy king to the 8th rank.',
          fen: '6k1/R7/8/8/8/8/5PPP/6K1 w - - 0 1',
        },
      ],
    },
    positions: [
      {
        fen: '6k1/R7/8/8/8/8/5PPP/6K1 w - - 0 1',
        description:
          'Use the rook on the 7th rank to create threats against the pawns and king.',
        difficulty: 3,
      },
    ],
    ecoCodes: [],
  },
  {
    name: 'Lucena Position',
    category: 'endgame' as const,
    difficulty: 3,
    description:
      'The most important winning technique in rook endgames. "Building a bridge" to promote a pawn.',
    lessonContent: {
      sections: [
        {
          title: 'The Position',
          text: 'White has a pawn on the 7th rank with the king on the 8th. The rook must help the king escape checks by "building a bridge."',
          fen: '1K1k4/1P6/8/8/8/8/8/1R6 w - - 0 1',
        },
        {
          title: 'The Bridge',
          text: 'Rook goes to the 4th or 5th rank, then interposes to block checks. Rd4, then after king comes out, Rd8+ blocks.',
          fen: '1K1k4/1P6/8/8/1R6/8/8/8 w - - 0 1',
        },
      ],
    },
    positions: [
      {
        fen: '1K1k4/1P6/8/8/8/8/r7/1R6 w - - 0 1',
        description: 'Execute the Lucena technique to promote the pawn.',
        difficulty: 3,
      },
    ],
    ecoCodes: [],
  },
  {
    name: 'Philidor Position',
    category: 'endgame' as const,
    difficulty: 3,
    description:
      'The key drawing technique in rook endgames. The defending side prevents pawn promotion with correct rook placement.',
    lessonContent: {
      sections: [
        {
          title: 'Third Rank Defense',
          text: 'Keep your rook on the 6th rank (3rd rank from your side) to prevent the enemy king from advancing. Switch to checks once the pawn reaches the 6th.',
          fen: '4k3/8/8/4PK2/8/4r3/8/4R3 b - - 0 1',
        },
      ],
    },
    positions: [
      {
        fen: '4k3/8/8/4PK2/8/4r3/8/4R3 b - - 0 1',
        description: 'As Black, hold the draw using the Philidor technique.',
        difficulty: 3,
      },
    ],
    ecoCodes: [],
  },
  {
    name: 'Opposition',
    category: 'endgame' as const,
    difficulty: 2,
    description:
      'A critical endgame concept where kings face each other. The player NOT to move has the advantage.',
    lessonContent: {
      sections: [
        {
          title: 'Direct Opposition',
          text: 'Kings face each other on the same file or rank with one square between them. The player to move must give way.',
          fen: '8/4k3/8/4K3/8/8/8/8 w - - 0 1',
        },
        {
          title: 'Using Opposition',
          text: "Gaining the opposition lets your king penetrate into the enemy position. It's the key to winning many pawn endgames.",
          fen: '8/8/4k3/8/4K3/4P3/8/8 w - - 0 1',
        },
      ],
    },
    positions: [
      {
        fen: '8/8/4k3/8/4K3/4P3/8/8 w - - 0 1',
        description: 'Win by gaining the opposition and advancing the pawn.',
        difficulty: 2,
      },
    ],
    ecoCodes: [],
  },
  {
    name: 'Triangulation',
    category: 'endgame' as const,
    difficulty: 4,
    description:
      'A technique where the king loses a tempo by taking three moves to reach a square it could reach in one, to gain the opposition.',
    lessonContent: {
      sections: [
        {
          title: 'Concept',
          text: 'When you need to reach the same position but with the opponent to move, triangle with your king: go sideways, then back, reaching the same square with the opponent to move.',
          fen: '8/8/3k4/8/3K4/3P4/8/8 w - - 0 1',
        },
      ],
    },
    positions: [
      {
        fen: '8/8/3k4/8/3K4/3P4/8/8 w - - 0 1',
        description:
          'Use triangulation to put Black in zugzwang and promote the pawn.',
        difficulty: 4,
      },
    ],
    ecoCodes: [],
  },
  {
    name: 'Zugzwang',
    category: 'endgame' as const,
    difficulty: 4,
    description:
      'A position where any move worsens your position. Being forced to move is a disadvantage. Common in endgames.',
    lessonContent: {
      sections: [
        {
          title: 'Concept',
          text: "In zugzwang, the obligation to move is a disadvantage. If it were your turn to NOT move, you'd be fine. Common in king and pawn endgames.",
          fen: '8/8/8/1K1k4/1P6/8/8/8 b - - 0 1',
        },
        {
          title: 'Example',
          text: 'Black is in zugzwang. Any king move allows the White pawn to advance and promote.',
          fen: '8/8/1k6/8/1PK5/8/8/8 b - - 0 1',
        },
      ],
    },
    positions: [
      {
        fen: '8/8/1k6/8/1PK5/8/8/8 b - - 0 1',
        description: 'Black is in zugzwang. Understand why any move loses.',
        difficulty: 4,
      },
    ],
    ecoCodes: [],
  },
  {
    name: 'Bishop vs Knight Endgame',
    category: 'endgame' as const,
    difficulty: 3,
    description:
      'Bishop excels in open positions with pawns on both sides. Knight excels in closed positions with fixed pawns.',
    lessonContent: {
      sections: [
        {
          title: 'Bishop Advantage',
          text: 'In open positions with pawns on both sides, the bishop dominates. It can switch between flanks instantly while the knight is slow.',
          fen: '8/pp3kpp/8/8/8/8/PP3BPP/6K1 w - - 0 1',
        },
        {
          title: 'Knight Advantage',
          text: 'In closed positions with fixed pawns, the knight can jump over barriers. The bishop may be blocked by its own pawns.',
          fen: '8/ppn2kpp/4p3/3pP3/3P4/8/PP3KPP/8 w - - 0 1',
        },
      ],
    },
    positions: [
      {
        fen: '8/pp3kpp/8/8/8/8/PP3BPP/6K1 w - - 0 1',
        description:
          "Use the bishop's range to create a passed pawn on one side while defending the other.",
        difficulty: 3,
      },
    ],
    ecoCodes: [],
  },
  {
    name: 'Queen Endgame',
    category: 'endgame' as const,
    difficulty: 4,
    description:
      'Queen endgames are tricky — perpetual check threats make winning difficult even with an extra pawn.',
    lessonContent: {
      sections: [
        {
          title: 'Key Ideas',
          text: 'Queen endgames are drawish because the queen can give perpetual check. To win with an extra pawn, you need to advance it while protecting your king from checks.',
          fen: '6k1/5q1p/6p1/8/8/6P1/5Q1P/6K1 w - - 0 1',
        },
      ],
    },
    positions: [
      {
        fen: '6k1/5q1p/6p1/5P2/8/6P1/5Q1P/6K1 w - - 0 1',
        description: 'Win with the extra pawn while avoiding perpetual check.',
        difficulty: 4,
      },
    ],
    ecoCodes: [],
  },
  {
    name: 'Fortress',
    category: 'endgame' as const,
    difficulty: 5,
    description:
      'A defensive setup where the weaker side builds an impenetrable position. The stronger side cannot make progress.',
    lessonContent: {
      sections: [
        {
          title: 'Concept',
          text: 'A fortress is a position where the stronger side cannot break through despite having more material. The defending pieces create an unbreakable wall.',
          fen: '8/8/4k3/8/8/4K3/4B3/8 w - - 0 1',
        },
        {
          title: 'Rook vs Bishop',
          text: 'A classic fortress: rook cannot win against bishop if the defending king stays near the corner of the opposite color to the bishop.',
          fen: '8/6k1/8/8/8/6K1/8/R4b2 w - - 0 1',
        },
      ],
    },
    positions: [
      {
        fen: '8/6k1/8/8/8/6K1/8/R4b2 w - - 0 1',
        description: 'Build a fortress as the defending side.',
        difficulty: 5,
      },
    ],
    ecoCodes: [],
  },
  {
    name: 'Stalemate Tricks',
    category: 'endgame' as const,
    difficulty: 3,
    description:
      'When losing, look for stalemate — a draw where you have no legal moves but are not in check. A great swindling resource.',
    lessonContent: {
      sections: [
        {
          title: 'Concept',
          text: "Stalemate occurs when a player has no legal moves but is not in check. It's a draw! The losing side should actively seek stalemate tricks.",
          fen: '5k2/5P2/5K2/8/8/8/8/8 b - - 0 1',
        },
        {
          title: 'Sacrifice for Stalemate',
          text: 'Give away all your remaining material to create a stalemate position. Queens can be sacrificed on purpose!',
          fen: '1q4k1/6pp/8/8/8/8/6PP/6QK b - - 0 1',
        },
      ],
    },
    positions: [
      {
        fen: '6k1/5ppp/8/8/8/8/6q1/7K w - - 0 1',
        description: 'Find the stalemate trick to save a draw.',
        difficulty: 3,
      },
    ],
    ecoCodes: [],
  },
  {
    name: 'Passed Pawn',
    category: 'endgame' as const,
    difficulty: 2,
    description:
      'A pawn with no enemy pawns to block or capture it. Passed pawns must be pushed — they are the winning trump in endgames.',
    lessonContent: {
      sections: [
        {
          title: 'Creating Passed Pawns',
          text: 'You create a passed pawn by exchanging pawns or advancing them past the enemy pawns. A protected passed pawn (supported by another pawn) is especially strong.',
          fen: '8/pp3k2/8/3P4/8/8/PP3K2/8 w - - 0 1',
        },
        {
          title: 'Outside Passed Pawn',
          text: 'A passed pawn on the side of the board (far from the action) is called an outside passed pawn. It decoys the enemy king, allowing your king to penetrate on the other side.',
          fen: '8/1p3k2/8/P7/8/5K2/1P6/8 w - - 0 1',
        },
      ],
    },
    positions: [
      {
        fen: '8/1p3k2/8/P7/8/5K2/1P6/8 w - - 0 1',
        description:
          'Use the outside passed pawn to win material on the other side.',
        difficulty: 2,
      },
    ],
    ecoCodes: [],
  },
];

async function seed() {
  const client = postgres(DATABASE_URL);
  const db = drizzle(client, { schema });

  const existing = await db.select().from(schema.techniques).limit(1);
  if (existing.length > 0) {
    console.log('Techniques already seeded, skipping.');
    await client.end();
    return;
  }

  console.log(`Seeding ${techniques.length} techniques...`);
  for (const technique of techniques) {
    await db.insert(schema.techniques).values(technique);
  }
  console.log(`Done! Seeded ${techniques.length} techniques.`);
  await client.end();
}

seed().catch(console.error);
