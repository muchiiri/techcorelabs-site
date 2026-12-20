import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-5 px-6 text-center">
      <p className="m-0 text-xs font-semibold uppercase tracking-[0.1em] text-tcl-red">404</p>
      <h1 className="display m-0 text-[44px]">This page doesn’t exist.</h1>
      <Link
        href="/"
        className="inline-flex h-12 items-center rounded-full bg-ui-primary px-[22px] text-[15px] font-semibold text-ui-on-primary"
      >
        Back to TechCoreLabs
      </Link>
    </main>
  );
}
