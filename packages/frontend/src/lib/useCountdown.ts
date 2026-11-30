import { useEffect, useRef, useState } from "react";

/**
 * Counts down from `seconds` once per second and calls `onDone` when it
 * reaches 0. Returns the seconds left.
 */
export function useCountdown(
  seconds: number,
  onDone: () => void,
  paused = false,
): number {
  const [secondsLeft, setSecondsLeft] = useState(seconds);

  const onTimeout = useRef(onDone);
  const wasPaused = useRef(false);

  useEffect(() => {
    onTimeout.current = onDone;
  });

  useEffect(() => {
    if (paused) {
      wasPaused.current = true;
      return;
    }

    if (wasPaused.current) {
      setSecondsLeft(seconds);
      wasPaused.current = false;
    }
  }, [paused, seconds]);

  useEffect(() => {
    if (paused || secondsLeft === 0) return;

    const timer = setInterval(() => {
      setSecondsLeft((s) => Math.max(s - 1, 0));
    }, 1000);

    return () => clearInterval(timer);
  }, [paused, secondsLeft]);

  useEffect(() => {
    if (secondsLeft === 0 && !paused) {
      onTimeout.current();
    }
  }, [secondsLeft, paused]);

  return secondsLeft;
}
