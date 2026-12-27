"use client";

import Link from "next/link";
import { useState } from "react";
import { Wordmark } from "./logo";
import { ThemeToggle } from "./theme-toggle";
import { githubRepoUrl } from "@/lib/utils";

export function SiteHeader({ signedIn = false }: { signedIn?: boolean }) {
  const [open, setOpen] = useState(false);
  const repository = githubRepoUrl() || "https://github.com/shouryatuhar/Reprism";

  return (
    <header className="sticky top-0 z-30 px-3 pt-3">
      <div className="nav-float flex items-center justify-between gap-3 px-3 py-2">
        <Link href="/" aria-label="Reprism home" className="shrink-0">
          <Wordmark />
        </Link>
        <nav className="hidden items-center gap-3 text-sm md:flex">
          <Link href="/demo">Demo</Link>
          <Link href="/privacy">Privacy</Link>
          {repository ? <a href={repository} target="_blank" rel="noreferrer">GitHub ↗</a> : null}
          {signedIn ? (
            <Link href="/app" className="btn-primary px-3 py-1.5 text-white">Dashboard</Link>
          ) : (
            <>
              <Link href="/login">Log in</Link>
              <Link href="/signup" className="btn-primary px-3 py-1.5 text-white">Sign up</Link>
            </>
          )}
          <ThemeToggle />
        </nav>
        <div className="flex items-center gap-2 md:hidden">
          <ThemeToggle />
          <button
            type="button"
            className="border border-[var(--line)] bg-[var(--solid)] px-3 py-1.5 text-sm"
            aria-expanded={open}
            onClick={() => setOpen((value) => !value)}
          >
            Menu
          </button>
        </div>
      </div>
      {open ? (
        <div className="nav-float glass mt-2 grid gap-2 p-3 text-sm md:hidden">
          <Link href="/demo" onClick={() => setOpen(false)}>Demo</Link>
          <Link href="/privacy" onClick={() => setOpen(false)}>Privacy</Link>
          {repository ? <a href={repository} target="_blank" rel="noreferrer">GitHub ↗</a> : null}
          {signedIn ? (
            <Link href="/app">Dashboard</Link>
          ) : (
            <>
              <Link href="/login">Log in</Link>
              <Link href="/signup">Sign up</Link>
            </>
          )}
        </div>
      ) : null}
    </header>
  );
}

export function SiteFooter() {
  const repository = githubRepoUrl() || "https://github.com/shouryatuhar/Reprism";
  return (
    <footer className="mt-16 px-4 py-10 text-sm muted">
      <div className="page-shell flex flex-wrap justify-between gap-4">
        <p>Reprism. Every bug has a story. Reproduce it.</p>
        <div className="flex flex-wrap gap-4">
          <Link href="/privacy">Privacy</Link>
          <Link href="/terms">Terms</Link>
          {repository ? <a href={repository} target="_blank" rel="noreferrer">GitHub ↗</a> : null}
        </div>
      </div>
    </footer>
  );
}
