// Copied from Iris (scripts/copy-site.mjs). Do not edit here.
import type { ButtonHTMLAttributes, ReactElement } from 'react';

export interface SiteButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'className' | 'style'> {
  /**
   * `outline` (default): bordered button.
   * `primary`: filled, for the main action.
   * `soft`: tinted, for an action repeated in a list.
   */
  readonly variant?: 'outline' | 'primary' | 'soft';
}

/** Button for public sites. Requires `@oliviercalmels/iris-site-button/styles.css`. */
export function SiteButton({ type = 'button', variant = 'outline', ...rest }: SiteButtonProps): ReactElement {
  return <button {...rest} className={`iris-site-button iris-site-button--${variant}`} type={type} />;
}
