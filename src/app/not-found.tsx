import Link from 'next/link';

export const metadata = { title: 'Page not found' };

export default function NotFound() {
  return (
    <div className="shell flex min-h-[60dvh] flex-col items-start justify-center gap-5 py-20">
      <p className="label-caps">Error 404</p>
      <h1 className="text-large">This page does not exist.</h1>
      <p className="max-w-prose text-callout text-ink-secondary">
        The link may be out of date. Everything on this site lives on one page.
      </p>
      <Link
        href="/" className="inline-flex min-h-11 items-center rounded-md bg-accent px-5 text-subhead font-medium text-on-accent transition-colors duration-150 hover:bg-accent-hover"
      >
        Back to the portfolio
      </Link>
    </div>
  );
}
