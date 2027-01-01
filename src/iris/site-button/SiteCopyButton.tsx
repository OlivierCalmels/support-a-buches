// Copied from Iris (scripts/copy-site.mjs). Do not edit here.
import { type ReactElement, type ReactNode, useEffect, useRef, useState } from 'react';

import { SiteButton } from './SiteButton';

export interface SiteCopyButtonProps {
  readonly children: ReactNode;
  /** Shown for two seconds after the copy. Defaults to « ✓ Copié ». */
  readonly copiedLabel?: ReactNode;
  /** Shown for two seconds when the browser refuses. Defaults to « Copie impossible ». */
  readonly errorLabel?: ReactNode;
  /** Text put in the clipboard. */
  readonly value: string;
}

const RESET_MS = 2000;

/** Copies `value` and says so in the button itself. */
export function SiteCopyButton({
  children,
  copiedLabel = '✓ Copié',
  errorLabel = 'Copie impossible',
  value,
}: SiteCopyButtonProps): ReactElement {
  const [status, setStatus] = useState<'copied' | 'error' | 'idle'>('idle');
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const copy = async (): Promise<void> => {
    try {
      await navigator.clipboard.writeText(value);
      setStatus('copied');
    } catch {
      setStatus('error');
    }
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setStatus('idle'), RESET_MS);
  };

  return (
    <SiteButton onClick={() => void copy()}>
      {status === 'copied' ? copiedLabel : status === 'error' ? errorLabel : children}
    </SiteButton>
  );
}
