// Copied from Iris (scripts/copy-site.mjs). Do not edit here.
import { type ReactElement, type ReactNode, useLayoutEffect, useRef } from 'react';

export interface SiteTab {
  /** Tab on screen. The consumer owns routing and computes it. */
  readonly active?: boolean;
  readonly href: string;
  readonly id: string;
  readonly label: string;
}

/** Props handed to `renderLink`. Spread them on the rendered anchor or router link. */
export interface SiteTabLinkRenderProps {
  readonly 'aria-current'?: 'page' | undefined;
  readonly 'aria-label'?: string | undefined;
  readonly 'children': ReactNode;
  readonly 'className': string;
  readonly 'href': string;
  readonly 'title': string;
}

export interface SiteTabStripProps {
  /** Target of the « ＋ » link. Omit it to hide the link. */
  readonly 'addHref'?: string;
  /** Defaults to « Ouvrir un autre onglet ». */
  readonly 'addLabel'?: string;
  /** Accessible name of the `<nav>`. Defaults to « Onglets ouverts ». */
  readonly 'aria-label'?: string;
  readonly 'onClose': (id: string) => void;
  /** Renders a link (e.g. React Router `<Link to={href} />`). Defaults to a plain `<a href>`. */
  readonly 'renderLink'?: (props: SiteTabLinkRenderProps) => ReactElement;
  readonly 'tabs': ReadonlyArray<SiteTab>;
}

const defaultRenderLink = ({ children, ...rest }: SiteTabLinkRenderProps): ReactElement => <a {...rest}>{children}</a>;

/**
 * Sticky bar of closable tabs, like a browser's. Keeps the active tab in view, and the
 * keyboard focus in the bar after a tab closes. On a small screen only the active tab
 * shows its close button. Requires `@oliviercalmels/iris-site-tab-strip/styles.css`.
 */
export function SiteTabStrip({
  addHref,
  addLabel = 'Ouvrir un autre onglet',
  'aria-label': ariaLabel = 'Onglets ouverts',
  onClose,
  renderLink = defaultRenderLink,
  tabs,
}: SiteTabStripProps): ReactElement {
  const listRef = useRef<HTMLDivElement>(null);
  const closing = useRef(false);
  const activeId = tabs.find((tab) => tab.active)?.id;

  useLayoutEffect(() => {
    const list = listRef.current;
    const active = list?.querySelector('[data-active]');
    if (list && active) {
      const outer = list.getBoundingClientRect();
      const inner = active.getBoundingClientRect();
      if (inner.left < outer.left) list.scrollLeft += inner.left - outer.left;
      else if (inner.right > outer.right) list.scrollLeft += inner.right - outer.right;
    }
    if (closing.current) (active ?? list)?.querySelector('a')?.focus({ preventScroll: true });
    closing.current = false;
  }, [activeId, tabs.length]);

  return (
    <nav aria-label={ariaLabel} className="iris-site-tab-strip">
      <div className="iris-site-tab-strip__list" ref={listRef}>
        {tabs.map((tab) => (
          <div className="iris-site-tab-strip__tab" data-active={tab.active ? '' : undefined} key={tab.id}>
            {renderLink({
              'aria-current': tab.active ? 'page' : undefined,
              'children': <span>{tab.label}</span>,
              'className': 'iris-site-tab-strip__link',
              'href': tab.href,
              'title': tab.label,
            })}
            <button
              aria-label={`Fermer ${tab.label}`}
              className="iris-site-tab-strip__close"
              onClick={() => {
                closing.current = true;
                onClose(tab.id);
              }}
              type="button"
            >
              ×
            </button>
          </div>
        ))}
      </div>
      {addHref === undefined ? null : renderLink({
        'aria-label': addLabel,
        'children': '＋',
        'className': 'iris-site-tab-strip__add',
        'href': addHref,
        'title': addLabel,
      })}
    </nav>
  );
}
