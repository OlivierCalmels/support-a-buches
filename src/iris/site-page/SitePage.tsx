// Copied from Iris (scripts/copy-site.mjs). Do not edit here.
import type { ReactElement, ReactNode } from 'react';

export interface SitePageProps {
  /** Replaces the header, e.g. a `<SiteTabStrip />`. */
  readonly bar?: ReactNode;
  readonly children?: ReactNode;
  /** Content of the sticky header, usually the site name in a link to the home page. */
  readonly header?: ReactNode;
}

/**
 * Page shell of a public site: sticky header (or `bar`), then a centered `<main>`.
 * Its stylesheet `@oliviercalmels/iris-site-page/styles.css` also defines the
 * `--iris-site-*` tokens used by every `site-*` package, so always load it.
 */
export function SitePage({ bar, children, header }: SitePageProps): ReactElement {
  return (
    <div className="iris-site-page">
      {bar ?? (header ? <header className="iris-site-page__header">{header}</header> : null)}
      <main aria-live="polite" className="iris-site-page__main">{children}</main>
    </div>
  );
}
