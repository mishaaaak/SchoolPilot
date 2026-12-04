import { useEffect, useState } from 'react';

const WORK_SECONDS = 25 * 60;
const BREAK_SECONDS = 5 * 60;

export type PomodoroPhase = 'work' | 'break';

function phaseDuration(phase: PomodoroPhase) {
  return phase === 'work' ? WORK_SECONDS : BREAK_SECONDS;
}

export function usePomodoro(onWorkSessionComplete?: () => void) {
  const [phase, setPhase] = useState<PomodoroPhase>('work');
  const [remainingSeconds, setRemainingSeconds] = useState(WORK_SECONDS);
  const [deadline, setDeadline] = useState<number | null>(null);

  useEffect(() => {
    if (deadline === null) return;

    const interval = setInterval(() => {
      const secondsLeft = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      if (secondsLeft > 0) {
        setRemainingSeconds(secondsLeft);
        return;
      }

      if (phase === 'work') onWorkSessionComplete?.();
      const nextPhase = phase === 'work' ? 'break' : 'work';
      const nextDuration = phaseDuration(nextPhase);
      setPhase(nextPhase);
      setRemainingSeconds(nextDuration);
      setDeadline(Date.now() + nextDuration * 1000);
    }, 1000);

    return () => clearInterval(interval);
  }, [deadline, onWorkSessionComplete, phase]);

  const start = () => {
    if (deadline === null) {
      setDeadline(Date.now() + remainingSeconds * 1000);
    }
  };

  const pause = () => {
    if (deadline === null) return;
    const secondsLeft = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
    if (secondsLeft === 0) {
      if (phase === 'work') onWorkSessionComplete?.();
      const nextPhase = phase === 'work' ? 'break' : 'work';
      const nextDuration = phaseDuration(nextPhase);
      setPhase(nextPhase);
      setRemainingSeconds(nextDuration);
    } else {
      setRemainingSeconds(secondsLeft);
    }
    setDeadline(null);
  };

  const reset = () => {
    setDeadline(null);
    setPhase('work');
    setRemainingSeconds(WORK_SECONDS);
  };

  return {
    phase,
    remainingSeconds,
    isRunning: deadline !== null,
    start,
    pause,
    reset,
  };
}
