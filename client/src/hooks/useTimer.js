import { useEffect, useRef, useState } from 'react';

/**
 * Countdown timer hook — mirrors startTimer()/clearInterval() from the
 * original vanilla-JS app.
 *
 * - A fresh countdown starts whenever `resetKey` changes (e.g. new question index).
 * - Only one interval ever runs at a time; the previous one is always cleared first.
 * - Cleans up automatically on unmount (React effect cleanup — no leaks).
 * - Call the returned `stop()` to end the countdown early (e.g. once answered).
 *
 * @param {number} seconds - starting seconds for this countdown
 * @param {Function} onExpire - called once when time runs out
 * @param {*} resetKey - changing this value restarts the timer
 */
export function useTimer(seconds, onExpire, resetKey) {
  const [timeLeft, setTimeLeft] = useState(seconds);
  const intervalRef = useRef(null);
  const onExpireRef = useRef(onExpire);

  useEffect(() => {
    onExpireRef.current = onExpire;
  }, [onExpire]);

  useEffect(() => {
    setTimeLeft(seconds);

    intervalRef.current = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          clearInterval(intervalRef.current);
          intervalRef.current = null;
          setTimeout(() => onExpireRef.current && onExpireRef.current(), 0);
          return 0;
        }
        return t - 1;
      });
    }, 1000);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resetKey]);

  const stop = () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  };

  return { timeLeft, stop };
}
