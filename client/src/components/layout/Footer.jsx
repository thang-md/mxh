import { ExternalLink } from "lucide-react";

const REPO_URL = "https://github.com/thang-md/mxh.git";

// The About link opens the project's README in the public repository.
const FOOTER_LINKS = [
  { href: `${REPO_URL}#readme`, label: "About", external: true },
];

/**
 * Footer — repository links on desktop. Hidden on mobile to
 * avoid clutter beside the fixed bottom tab bar.
 */
export default function Footer() {
  return (
    <footer className="mt-12 hidden border-t border-zinc-200 text-xs text-zinc-500 dark:border-zinc-800 md:block">
      <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-2 px-4 py-6 sm:flex-row sm:px-6">
        <p>
          MXH · © {new Date().getFullYear()}
        </p>
        <ul className="flex items-center gap-4">
          {FOOTER_LINKS.map((link) => (
            <li key={link.label}>
              <a
                href={link.href}
                target={link.external ? "_blank" : undefined}
                rel={link.external ? "noreferrer noopener" : undefined}
                className="transition-colors duration-fast hover:text-zinc-900 dark:hover:text-zinc-200"
              >
                {link.label}
              </a>
            </li>
          ))}
          <li>
            <a
              href={REPO_URL}
              target="_blank"
              rel="noreferrer noopener"
              aria-label="GitHub repository"
              className="inline-flex items-center gap-1 transition-colors duration-fast hover:text-zinc-900 dark:hover:text-zinc-200"
            >
              GitHub
              <ExternalLink className="size-3" aria-hidden="true" />
            </a>
          </li>
        </ul>
      </div>
    </footer>
  );
}
