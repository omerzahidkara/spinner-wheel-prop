/**
 * A deliberately small, dependency-free confetti effect.
 *
 * The particle pattern is deterministic. Confetti is presentation only, so it
 * does not need a random source (and must never influence wheel selection).
 */

export interface ConfettiOptions {
  /** The document container whose viewport should receive the effect. */
  container: HTMLElement;
  /** Set by the caller when reduced motion is preferred. */
  reducedMotion?: boolean;
  /** Maximum number of particles. Kept intentionally bounded. */
  particleCount?: number;
  /** How long the effect should run. */
  durationMs?: number;
}

export interface ConfettiController {
  start(): void;
  stop(): void;
}

interface Particle {
  x: number;
  y: number;
  velocityX: number;
  velocityY: number;
  rotation: number;
  rotationVelocity: number;
  width: number;
  height: number;
  color: string;
  phase: number;
}

const DEFAULT_PARTICLE_COUNT = 36;
const MAX_PARTICLE_COUNT = 72;
const DEFAULT_DURATION_MS = 1_900;
const COLORS = ["#ff4d6d", "#ffb703", "#3a86ff", "#8338ec", "#06d6a0", "#111111"];

function clamp(value: number, minimum: number, maximum: number): number {
  return Math.min(maximum, Math.max(minimum, value));
}

function createParticles(count: number, width: number, height: number): Particle[] {
  return Array.from({ length: count }, (_, index) => {
    const side = index % 2 === 0 ? 1 : -1;
    const normalized = index / Math.max(1, count - 1);
    const wave = Math.sin(index * 2.37);

    return {
      x: side === 1 ? -10 : width + 10,
      y: height * (0.2 + normalized * 0.48),
      velocityX: side * (2.2 + (index % 5) * 0.5),
      velocityY: -5.6 - (index % 4) * 0.7,
      rotation: wave * Math.PI,
      rotationVelocity: side * (0.08 + (index % 4) * 0.025),
      width: 7 + (index % 3) * 2,
      height: 4 + (index % 2) * 2,
      color: COLORS[index % COLORS.length],
      phase: normalized * Math.PI * 2,
    };
  });
}

function resizeCanvas(canvas: HTMLCanvasElement, width: number, height: number): number {
  const devicePixelRatio = Math.min(2, Math.max(1, canvas.ownerDocument.defaultView?.devicePixelRatio ?? 1));
  canvas.width = Math.max(1, Math.ceil(width * devicePixelRatio));
  canvas.height = Math.max(1, Math.ceil(height * devicePixelRatio));
  canvas.style.width = `${width}px`;
  canvas.style.height = `${height}px`;
  return devicePixelRatio;
}

/** Create a self-cleaning, edge-launched confetti effect. */
export function createConfetti(options: ConfettiOptions): ConfettiController {
  const { container } = options;
  const documentRef = container.ownerDocument;
  const view = documentRef.defaultView;
  const reducedMotion = options.reducedMotion ?? false;
  const particleCount = clamp(Math.round(options.particleCount ?? DEFAULT_PARTICLE_COUNT), 0, MAX_PARTICLE_COUNT);
  const durationMs = clamp(options.durationMs ?? DEFAULT_DURATION_MS, 400, 4_000);

  let canvas: HTMLCanvasElement | undefined;
  let animationFrame: number | undefined;
  let isRunning = false;

  const stop = (): void => {
    if (animationFrame !== undefined && view) {
      view.cancelAnimationFrame(animationFrame);
    }
    animationFrame = undefined;
    isRunning = false;
    canvas?.remove();
    canvas = undefined;
  };

  const start = (): void => {
    if (reducedMotion || particleCount === 0 || !view || isRunning) {
      return;
    }

    stop();
    isRunning = true;
    canvas = documentRef.createElement("canvas");
    canvas.className = "confetti-canvas";
    canvas.setAttribute("aria-hidden", "true");
    container.append(canvas);

    const width = Math.max(1, container.clientWidth || view.innerWidth);
    const height = Math.max(1, container.clientHeight || view.innerHeight);
    const devicePixelRatio = resizeCanvas(canvas, width, height);
    const context = canvas.getContext("2d");
    if (!context) {
      stop();
      return;
    }

    const particles = createParticles(particleCount, width, height);
    const startedAt = view.performance.now();

    const animate = (timestamp: number): void => {
      if (!canvas || !isRunning) {
        return;
      }

      const elapsed = timestamp - startedAt;
      const progress = clamp(elapsed / durationMs, 0, 1);
      context.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
      context.clearRect(0, 0, width, height);
      context.globalAlpha = 1 - progress * 0.35;

      for (const particle of particles) {
        particle.x += particle.velocityX;
        particle.velocityY += 0.12;
        particle.y += particle.velocityY;
        particle.rotation += particle.rotationVelocity;

        context.save();
        context.translate(particle.x + Math.sin(particle.phase + elapsed * 0.004) * 2, particle.y);
        context.rotate(particle.rotation);
        context.fillStyle = particle.color;
        context.fillRect(-particle.width / 2, -particle.height / 2, particle.width, particle.height);
        context.restore();
      }

      context.globalAlpha = 1;
      if (progress >= 1) {
        stop();
        return;
      }

      animationFrame = view.requestAnimationFrame(animate);
    };

    animationFrame = view.requestAnimationFrame(animate);
  };

  return { start, stop };
}
