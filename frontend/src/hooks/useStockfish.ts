import { useEffect, useRef, useState, useCallback } from "react";

interface StockfishState {
  isReady: boolean;
  isThinking: boolean;
  bestMove: string | null;
  evaluation: number | null;
  depth: number;
}

interface UseStockfishOptions {
  skillLevel?: number; // 0-20
  depth?: number;
}

export function useStockfish(options: UseStockfishOptions = {}) {
  const { skillLevel = 10, depth = 15 } = options;
  const workerRef = useRef<Worker | null>(null);
  const [state, setState] = useState<StockfishState>({
    isReady: false,
    isThinking: false,
    bestMove: null,
    evaluation: null,
    depth: 0,
  });

  useEffect(() => {
    // stockfish npm package exposes a worker-compatible JS file
    const wasmSupported =
      typeof WebAssembly === "object" &&
      typeof WebAssembly.instantiateStreaming === "function";

    const workerPath = wasmSupported
      ? new URL(
          "../../node_modules/stockfish/bin/stockfish-18-lite-single.js",
          import.meta.url,
        )
      : new URL(
          "../../node_modules/stockfish/bin/stockfish-18-asm.js",
          import.meta.url,
        );

    const worker = new Worker(workerPath);
    workerRef.current = worker;

    worker.onmessage = (event: MessageEvent) => {
      const line = typeof event.data === "string" ? event.data : "";

      if (line === "uciok") {
        worker.postMessage(`setoption name Skill Level value ${skillLevel}`);
        worker.postMessage("isready");
      }

      if (line === "readyok") {
        setState((prev) => ({ ...prev, isReady: true }));
      }

      if (line.startsWith("info") && line.includes("score cp")) {
        const cpMatch = line.match(/score cp (-?\d+)/);
        const depthMatch = line.match(/depth (\d+)/);
        if (cpMatch) {
          setState((prev) => ({
            ...prev,
            evaluation: parseInt(cpMatch[1]) / 100,
            depth: depthMatch ? parseInt(depthMatch[1]) : prev.depth,
          }));
        }
      }

      if (line.startsWith("bestmove")) {
        const move = line.split(" ")[1];
        setState((prev) => ({
          ...prev,
          bestMove: move,
          isThinking: false,
        }));
      }
    };

    worker.postMessage("uci");

    return () => {
      worker.terminate();
      workerRef.current = null;
    };
  }, [skillLevel]);

  const analyze = useCallback(
    (fen: string) => {
      if (workerRef.current && state.isReady) {
        setState((prev) => ({ ...prev, isThinking: true, bestMove: null }));
        workerRef.current.postMessage(`position fen ${fen}`);
        workerRef.current.postMessage(`go depth ${depth}`);
      }
    },
    [state.isReady, depth],
  );

  const stop = useCallback(() => {
    if (workerRef.current) {
      workerRef.current.postMessage("stop");
    }
  }, []);

  return { ...state, analyze, stop };
}
