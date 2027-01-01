// Copied from Iris (scripts/copy-site.mjs). Do not edit here.
import type { ReactElement, ReactNode } from 'react';

export interface SiteFilterOption {
  /** Number of results, after the label. */
  readonly count?: number;
  readonly label: ReactNode;
  readonly value: string;
}

export interface SiteFiltersProps {
  /** Accessible name of the group. */
  readonly 'aria-label': string;
  /** A tap on the selected option clears it: `onValueChange('')`. Defaults to `false`. */
  readonly 'clearable'?: boolean;
  /** Called with the tapped option, never with the one already selected. */
  readonly 'onValueChange': (value: string) => void;
  readonly 'options': ReadonlyArray<SiteFilterOption>;
  readonly 'value': string;
  /** `grid` (default): two equal columns. `pills`: rounded buttons that wrap. */
  readonly 'variant'?: 'grid' | 'pills';
}

/** Buttons to pick one option. Requires `@oliviercalmels/iris-site-filters/styles.css`. */
export function SiteFilters({
  'aria-label': ariaLabel,
  clearable = false,
  onValueChange,
  options,
  value,
  variant = 'grid',
}: SiteFiltersProps): ReactElement {
  const select = (next: string): void => {
    if (next !== value) onValueChange(next);
    else if (clearable) onValueChange('');
  };

  return (
    <div aria-label={ariaLabel} className={`iris-site-filters iris-site-filters--${variant}`} role="group">
      {options.map((option) => (
        <button
          aria-pressed={option.value === value}
          className="iris-site-filters__option"
          key={option.value}
          onClick={() => select(option.value)}
          type="button"
        >
          {option.label}
          {option.count === undefined ? null : <> <span className="iris-site-filters__count">{option.count}</span></>}
        </button>
      ))}
    </div>
  );
}
