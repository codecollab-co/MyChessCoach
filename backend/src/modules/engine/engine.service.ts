import { Injectable, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { spawn, ChildProcessWithoutNullStreams } from 'child_process';

interface AnalysisResult {
  bestMove: string;
  evaluation: number;
  depth: number;
  pv: string;
}

@Injectable()
export class EngineService implements OnModuleDestroy {
  private stockfishPath: string;
  private processes: ChildProcessWithoutNullStreams[] = [];

  constructor(private configService: ConfigService) {
    this.stockfishPath =
      this.configService.get<string>('stockfish.path') || 'stockfish';
  }

  async analyze(fen: string, depth = 20): Promise<AnalysisResult> {
    return new Promise((resolve, reject) => {
      const stockfish = spawn(this.stockfishPath);
      this.processes.push(stockfish);

      const result: AnalysisResult = {
        bestMove: '',
        evaluation: 0,
        depth: 0,
        pv: '',
      };

      stockfish.stdout.on('data', (data: Buffer) => {
        const lines = data.toString().split('\n');
        for (const line of lines) {
          if (line.startsWith('info') && line.includes('score cp')) {
            const cpMatch = line.match(/score cp (-?\d+)/);
            const depthMatch = line.match(/depth (\d+)/);
            const pvMatch = line.match(/pv (.+)/);
            if (cpMatch) result.evaluation = parseInt(cpMatch[1], 10) / 100;
            if (depthMatch) result.depth = parseInt(depthMatch[1], 10);
            if (pvMatch) result.pv = pvMatch[1];
          }
          if (line.startsWith('bestmove')) {
            result.bestMove = line.split(' ')[1];
            stockfish.kill();
            this.processes = this.processes.filter((p) => p !== stockfish);
            resolve(result);
          }
        }
      });

      stockfish.stderr.on('data', (data: Buffer) => {
        reject(new Error(`Stockfish error: ${data.toString()}`));
      });

      stockfish.stdin.write('uci\n');
      stockfish.stdin.write(`position fen ${fen}\n`);
      stockfish.stdin.write(`go depth ${depth}\n`);
    });
  }

  onModuleDestroy() {
    for (const proc of this.processes) {
      proc.kill();
    }
  }
}
