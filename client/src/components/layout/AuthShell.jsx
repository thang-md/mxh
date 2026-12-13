import { Link } from "react-router-dom";

import Logo from "../ui/Logo.jsx";

/**
 * AuthShell — shared chrome for Login & Register.
 *
 * Layout:
 *  - On `lg:` two columns — left brand panel with a centered logo,
 *    right form card centered in the viewport.
 *  - Below `lg:` collapses to one column with a small wordmark on top.
 */

function BrandPanel() {
  return (
    <aside
      aria-hidden="true"
      className="relative hidden overflow-hidden bg-gradient-to-br from-brand-600 to-brand-800 lg:flex lg:flex-col lg:justify-between lg:p-12 lg:text-white"
    >
      <svg
        className="pointer-events-none absolute inset-0 size-full opacity-15"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <pattern
            id="auth-grid"
            width="32"
            height="32"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M0 32 V0 H32"
              fill="none"
              stroke="currentColor"
              strokeWidth="0.5"
            />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#auth-grid)" />
      </svg>

      <div
        className="pointer-events-none absolute -left-24 -top-24 size-72 rounded-full bg-white/10 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-32 -right-16 size-96 rounded-full bg-brand-400/20 blur-3xl"
        aria-hidden="true"
      />

      <Link to="/" className="relative z-10 inline-flex items-center text-white">
        <Logo wordmark className="h-8 w-auto" />
      </Link>

      <div className="relative z-10 flex flex-1 items-center justify-center">
        <Logo
          wordmark={false}
          color="#000000"
          className="size-64 xl:size-80"
        />
      </div>

      <p className="relative z-10 text-xs text-brand-100/70">
        © {new Date().getFullYear()} MXH
      </p>
    </aside>
  );
}

export default function AuthShell({ title, children, footer }) {
  return (
    <div className="grid min-h-screen bg-zinc-950 text-zinc-100 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <BrandPanel />

      <main className="flex flex-col items-center justify-center px-4 py-12 sm:px-6 lg:py-16">
        <div className="w-full max-w-md">
          <Link
            to="/"
            aria-label="MXH home"
            className="mb-8 inline-flex items-center lg:hidden"
          >
            <Logo wordmark className="h-7 w-auto" />
          </Link>

          <section
            aria-labelledby="auth-title"
            className="motion-safe:animate-fade-up rounded-2xl border border-zinc-200 bg-white p-8 shadow-sm sm:p-10 dark:border-zinc-800 dark:bg-zinc-900"
          >
            <header className="mb-6 space-y-1.5">
              <h2
                id="auth-title"
                className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50"
              >
                {title}
              </h2>
            </header>

            {children}
          </section>

          {footer && (
            <p className="mt-6 text-center text-sm text-zinc-500 dark:text-zinc-400">
              {footer}
            </p>
          )}

        </div>
      </main>
    </div>
  );
}
