import { Injectable } from '@nestjs/common';

interface ClockState {
  whiteMs: number;
  blackMs: number;
  activeColor: 'white' | 'black';
  lastTick: number;
  increment: number;
  isRunning: boolean;
}

@Injectable()
export class ClockService {
  private clocks = new Map<string, ClockState>();

  startClock(
    gameId: string,
    whiteMs: number,
    blackMs: number,
    increment: number,
  ) {
    this.clocks.set(gameId, {
      whiteMs,
      blackMs,
      activeColor: 'white',
      lastTick: Date.now(),
      increment,
      isRunning: true,
    });
  }

  switchClock(gameId: string): { whiteMs: number; blackMs: number } | null {
    const clock = this.clocks.get(gameId);
    if (!clock || !clock.isRunning) return null;

    const now = Date.now();
    const elapsed = now - clock.lastTick;

    // Deduct time from active player
    if (clock.activeColor === 'white') {
      clock.whiteMs = Math.max(0, clock.whiteMs - elapsed);
      clock.whiteMs += clock.increment * 1000; // add increment
      clock.activeColor = 'black';
    } else {
      clock.blackMs = Math.max(0, clock.blackMs - elapsed);
      clock.blackMs += clock.increment * 1000;
      clock.activeColor = 'white';
    }

    clock.lastTick = now;
    return { whiteMs: clock.whiteMs, blackMs: clock.blackMs };
  }

  getTime(gameId: string): {
    whiteMs: number;
    blackMs: number;
    activeColor: 'white' | 'black';
  } | null {
    const clock = this.clocks.get(gameId);
    if (!clock) return null;

    const now = Date.now();
    const elapsed = clock.isRunning ? now - clock.lastTick : 0;

    const whiteMs =
      clock.activeColor === 'white'
        ? Math.max(0, clock.whiteMs - elapsed)
        : clock.whiteMs;
    const blackMs =
      clock.activeColor === 'black'
        ? Math.max(0, clock.blackMs - elapsed)
        : clock.blackMs;

    return { whiteMs, blackMs, activeColor: clock.activeColor };
  }

  checkTimeout(gameId: string): 'white' | 'black' | null {
    const time = this.getTime(gameId);
    if (!time) return null;
    if (time.whiteMs <= 0) return 'white';
    if (time.blackMs <= 0) return 'black';
    return null;
  }

  stopClock(gameId: string) {
    const clock = this.clocks.get(gameId);
    if (clock) {
      // Finalize time before stopping
      const time = this.getTime(gameId);
      if (time) {
        clock.whiteMs = time.whiteMs;
        clock.blackMs = time.blackMs;
      }
      clock.isRunning = false;
    }
  }

  removeClock(gameId: string) {
    this.clocks.delete(gameId);
  }
}
