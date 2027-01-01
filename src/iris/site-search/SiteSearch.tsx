// Copied from Iris (scripts/copy-site.mjs). Do not edit here.
import type { ReactElement } from 'react';

export interface SiteSearchProps {
  /** Accessible name, also shown as the placeholder (« Chercher une recette… »). */
  readonly label: string;
  /** Called with the raw text, spaces included. */
  readonly onValueChange: (value: string) => void;
  readonly value: string;
}

/** Full-width search field. Requires `@oliviercalmels/iris-site-search/styles.css`. */
export function SiteSearch({ label, onValueChange, value }: SiteSearchProps): ReactElement {
  return (
    <input
      aria-label={label}
      autoComplete="off"
      className="iris-site-search"
      onChange={(event) => onValueChange(event.target.value)}
      placeholder={`${label}…`}
      type="search"
      value={value}
    />
  );
}
