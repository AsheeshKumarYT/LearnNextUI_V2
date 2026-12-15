import { Fragment } from 'react';
import { Link } from 'react-router-dom';
import { APP_NAME } from '@/config/app';
import { LEGAL_PAGES } from '@/config/legal';

const VERSION = 'v0.1.0';

/** The legal links (Privacy / Cookie Policy — every role), as small muted links with dots between */
function FooterLinks({ links }) {
  return links.map((l) => (
    <Fragment key={l.to}>
      <span aria-hidden="true">·</span>
      <Link to={l.to} className="rounded transition-colors hover:text-text-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus">
        {l.label}
      </Link>
    </Fragment>
  ));
}

export function Footer() {
  const year = new Date().getFullYear();
  const links = LEGAL_PAGES;
  return (
    <footer className="mt-auto sm:border-t sm:border-border">
      {/* Phones: one quiet centred line above the bottom tab bar (two stacked lines with a status dot looked untidy) */}
      <p className="flex flex-wrap items-center justify-center gap-x-1.5 px-4 pb-3 pt-1.5 text-[11px] text-text-muted/80 sm:hidden">
        <span>
          © {year} {APP_NAME}
        </span>
        <FooterLinks links={links} />
        <span aria-hidden="true">·</span>
        <span>{VERSION}</span>
      </p>
      <div className="mx-auto hidden w-full max-w-[1440px] items-center justify-between gap-2 px-6 py-5 text-xs text-text-muted sm:flex">
        <span className="flex flex-wrap items-center gap-x-2">
          <span>
            © {year} {APP_NAME}. All rights reserved.
          </span>
          <FooterLinks links={links} />
        </span>
        <span className="flex items-center gap-2">
          <span className="relative flex size-2">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-success opacity-40" />
            <span className="relative inline-flex size-2 rounded-full bg-success" />
          </span>
          All systems operational · {VERSION}
        </span>
      </div>
    </footer>
  );
}
