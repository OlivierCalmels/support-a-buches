// Copied from Iris (scripts/copy-site.mjs). Do not edit here.
import type { ReactElement, ReactNode } from 'react';

export interface SiteCardGridProps {
  readonly 'aria-label'?: string;
  readonly 'children'?: ReactNode;
  /** `auto` (default): as many 140 px columns as fit. A number: that many equal columns. */
  readonly 'columns'?: 'auto' | number;
}

/** Props handed to `renderLink`. Spread them on the rendered anchor or router link. */
export interface SiteCardLinkRenderProps {
  readonly children: ReactNode;
  readonly className: string;
  readonly href: string;
}

export interface SiteCardProps {
  /** Small control over the right side of a `row` card, outside the link. */
  readonly action?: ReactNode;
  readonly href: string;
  /** Emoji or icon above the title. */
  readonly icon?: ReactNode;
  /** Thumbnail URL, decorative. */
  readonly image?: string;

  /**
   * `row` (default): full-width list item.
   * `tile`: grid item. `hero`: large centered tile, for a home page.
   */
  readonly layout?: 'hero' | 'row' | 'tile';
  /** Renders the link (e.g. React Router `<Link to={href} />`). Defaults to a plain `<a href>`. */
  readonly renderLink?: (props: SiteCardLinkRenderProps) => ReactElement;
  readonly subtitle?: ReactNode;
  readonly title: ReactNode;
}

const defaultRenderLink = ({ children, className, href }: SiteCardLinkRenderProps): ReactElement => (
  <a className={className} href={href}>{children}</a>
);

/** Card that is one large link. Requires `@oliviercalmels/iris-site-card/styles.css`. */
export function SiteCard({
  action,
  href,
  icon,
  image,
  layout = 'row',
  renderLink = defaultRenderLink,
  subtitle,
  title,
}: SiteCardProps): ReactElement {
  const modifiers = [image ? ' iris-site-card__link--image' : '', action ? ' iris-site-card__link--action' : ''].join('');
  return (
    <div className={`iris-site-card iris-site-card--${layout}`}>
      {renderLink({
        children: (
          <>
            {image ? <img alt="" className="iris-site-card__image" loading="lazy" src={image} /> : null}
            {icon ? <span className="iris-site-card__icon">{icon}</span> : null}
            <span>
              <strong className="iris-site-card__title">{title}</strong>
              {subtitle ? <span className="iris-site-card__subtitle">{subtitle}</span> : null}
            </span>
          </>
        ),
        className: `iris-site-card__link${modifiers}`,
        href,
      })}
      {action ? <div className="iris-site-card__action">{action}</div> : null}
    </div>
  );
}

/** Grid for `tile` and `hero` cards. */
export function SiteCardGrid({ 'aria-label': ariaLabel, children, columns = 'auto' }: SiteCardGridProps): ReactElement {
  const style = columns === 'auto' ? undefined : { gridTemplateColumns: `repeat(${columns}, 1fr)` };
  return (
    <div aria-label={ariaLabel} className="iris-site-card-grid" role={ariaLabel ? 'group' : undefined} style={style}>
      {children}
    </div>
  );
}
