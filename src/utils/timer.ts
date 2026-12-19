export class PreciseStopwatch {
  private startTime: number = 0;
  private elapsedTime: number = 0;
  private timerId: number | null = null;
  private isRunning: boolean = false;
  private onTickCallback?: (elapsedMs: number) => void;

  constructor(onTick?: (elapsedMs: number) => void) {
    this.onTickCallback = onTick;
  }

  public start(): void {
    if (this.isRunning) return;
    this.startTime = performance.now() - this.elapsedTime;
    this.isRunning = true;

    const tick = () => {
      if (!this.isRunning) return;
      this.elapsedTime = performance.now() - this.startTime;
      if (this.onTickCallback) {
        this.onTickCallback(this.elapsedTime);
      }
      this.timerId = requestAnimationFrame(tick);
    };

    this.timerId = requestAnimationFrame(tick);
  }

  public pause(): number {
    if (!this.isRunning) return this.elapsedTime;
    if (this.timerId !== null) {
      cancelAnimationFrame(this.timerId);
      this.timerId = null;
    }
    this.isRunning = false;
    return this.elapsedTime;
  }

  public reset(): number {
    this.pause();
    this.elapsedTime = 0;
    if (this.onTickCallback) {
      this.onTickCallback(0);
    }
    return 0;
  }

  public getElapsed(): number {
    if (this.isRunning) {
      this.elapsedTime = performance.now() - this.startTime;
    }
    return this.elapsedTime;
  }

  public running(): boolean {
    return this.isRunning;
  }
}
