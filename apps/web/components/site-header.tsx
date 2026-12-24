import Link from "next/link";
import { Wordmark } from "./logo";
import { ThemeToggle } from "./theme-toggle";
import { githubRepoUrl } from "@/lib/utils";

export function SiteHeader({ signedIn = false }: { signedIn?: boolean }) {
  return (
    <header className="sticky top-0 z-20 border-b border-[var(--line)] glass">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        <Link href="/" aria-label="Reprism home">
          <Wordmark />
        </Link>
        <nav className="flex flex-wrap items-center gap-x-3 gap-y-2 text-sm">
          <Link href="/demo">Demo</Link>
          <Link href="/privacy" className="hidden sm:inline">Privacy</Link>
          <a href={githubRepoUrl()} className="hidden sm:inline">GitHub</a>
          {signedIn ? (
            <Link href="/app" className="rounded-lg bg-[var(--violet)] px-3 py-1.5 text-white">
              Dashboard
            </Link>
          ) : (
            <>
              <Link href="/login">Log in</Link>
              <Link href="/signup" className="rounded-lg bg-[var(--violet)] px-3 py-1.5 text-white">
                Sign up
              </Link>
            </>
          )}
          <ThemeToggle />
        </nav>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="border-t border-[var(--line)] px-4 py-8 text-sm muted">
      <div className="mx-auto flex max-w-6xl flex-wrap justify-between gap-4">
        <p>Reprism. Every bug has a story. Reproduce it.</p>
        <div className="flex gap-4">
          <Link href="/privacy">Privacy</Link>
          <Link href="/terms">Terms</Link>
          <a href={githubRepoUrl()}>GitHub</a>
        </div>
      </div>
    </footer>
  );
}
