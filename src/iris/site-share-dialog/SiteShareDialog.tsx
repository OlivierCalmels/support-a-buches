// Copied from Iris (scripts/copy-site.mjs). Do not edit here.
import { type ReactElement, type ReactNode, useEffect, useRef } from 'react';

import { SiteButton, SiteCopyButton } from '../site-button';

export interface SiteShareDialogProps {
  /** Sentence under the title. */
  readonly description?: ReactNode;
  /** Called once closed, by the button, the Escape key or the system back gesture. Unmount the dialog there. */
  readonly onClose: () => void;
  /** QR code of `url` as an SVG string, from the generator of your choice. Trusted markup only. */
  readonly qrSvg?: string;
  /** Name of the shared content. */
  readonly title: string;
  readonly url: string;
}

/**
 * Modal to share an address: QR code, link, copy button, and the system share sheet
 * where it exists. Open while mounted. Requires
 * `@oliviercalmels/iris-site-share-dialog/styles.css`.
 */
export function SiteShareDialog({ description, onClose, qrSvg, title, url }: SiteShareDialogProps): ReactElement {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (!ref.current?.open) ref.current?.showModal();
  }, []);

  return (
    <dialog aria-label={title} className="iris-site-share-dialog" onClose={onClose} ref={ref}>
      <h2 className="iris-site-share-dialog__title">{title}</h2>
      {description ? <p className="iris-site-share-dialog__description">{description}</p> : null}
      {qrSvg ? <div className="iris-site-share-dialog__qr" dangerouslySetInnerHTML={{ __html: qrSvg }} /> : null}
      <p className="iris-site-share-dialog__url">{url}</p>
      <div className="iris-site-share-dialog__actions">
        <SiteCopyButton copiedLabel="✓ Lien copié" value={url}>Copier le lien</SiteCopyButton>
        {'share' in navigator ? (
          <SiteButton onClick={() => void navigator.share({ title, url }).catch(() => undefined)}>Partager…</SiteButton>
        ) : null}
        <SiteButton onClick={() => ref.current?.close()} variant="primary">Fermer</SiteButton>
      </div>
    </dialog>
  );
}
