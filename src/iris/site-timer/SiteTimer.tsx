// Copied from Iris (scripts/copy-site.mjs). Do not edit here.
import { type ReactElement, type ReactNode, useEffect, useRef, useState } from 'react';

import { ring } from './ring';

export interface SiteTimerProps {
  /** End time, in epoch milliseconds. Store it to resume after a reload. Change the `key` with it. */
  readonly endsAt: number;
  readonly label: ReactNode;
  /** Called once at zero, also when mounted after `endsAt`. */
  readonly onFinish?: () => void;
  /** Called by the button. Unmount the timer there. */
  readonly onStop: () => void;
  /** Rings and vibrates at zero, where the browser allows it. Defaults to `true`. */
  readonly sound?: boolean;
  /** Defaults to « Arrêter ». */
  readonly stopLabel?: ReactNode;
}

const TICK_MS = 250;

const secondsUntil = (time: number): number => Math.max(0, Math.round((time - Date.now()) / 1000));
const twoDigits = (value: number): string => String(value).padStart(2, '0');

/** Countdown bar fixed at the bottom of the screen. Requires `@oliviercalmels/iris-site-timer/styles.css`. */
export function SiteTimer({
  endsAt,
  label,
  onFinish,
  onStop,
  sound = true,
  stopLabel = 'Arrêter',
}: SiteTimerProps): ReactElement {
  const [left, setLeft] = useState(() => secondsUntil(endsAt));
  const latest = useRef({ onFinish, sound });
  useEffect(() => {
    latest.current = { onFinish, sound };
  });

  useEffect(() => {
    let done = false;
    const tick = (): void => {
      const seconds = secondsUntil(endsAt);
      setLeft(seconds);
      if (seconds > 0 || done) return;
      done = true;
      clearInterval(interval);
      if (latest.current.sound) ring();
      latest.current.onFinish?.();
    };
    const interval = setInterval(tick, TICK_MS);
    tick();
    return () => clearInterval(interval);
  }, [endsAt]);

  return (
    <div className={`iris-site-timer${left === 0 ? ' iris-site-timer--done' : ''}`} role="timer">
      <span className="iris-site-timer__label">{label}</span>
      <strong className="iris-site-timer__time">{twoDigits(Math.floor(left / 60))}:{twoDigits(left % 60)}</strong>
      <button className="iris-site-timer__stop" onClick={onStop} type="button">{stopLabel}</button>
    </div>
  );
}
