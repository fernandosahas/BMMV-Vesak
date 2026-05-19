'use client';
import { useCallback } from 'react';

export function useConfetti() {
  const fire = useCallback(async () => {
    const confetti = (await import('canvas-confetti')).default;
    const colors = ['#f4c542', '#ff9f1c', '#c9184a', '#ff6b9d', '#ffffff'];

    const burst = (particleRatio: number, opts: confetti.Options) =>
      confetti({
        ...opts,
        origin: { y: 0.7 },
        colors,
        particleCount: Math.floor(200 * particleRatio),
      });

    burst(0.25, { spread: 26, startVelocity: 55 });
    burst(0.2,  { spread: 60 });
    burst(0.35, { spread: 100, decay: 0.91, scalar: 0.8 });
    burst(0.1,  { spread: 120, startVelocity: 25, decay: 0.92, scalar: 1.2 });
    burst(0.1,  { spread: 120, startVelocity: 45 });

    // Lotus petals effect
    setTimeout(() => {
      confetti({ particleCount: 80, spread: 200, origin: { x: 0.5, y: 0.5 }, ticks: 200, colors });
    }, 300);
  }, []);

  return { fire };
}
