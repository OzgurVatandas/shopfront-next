import Link from "next/link";
import { CartLink } from "./CartLink";
import { ThemeToggle } from "./ThemeToggle";

export function Header() {
  return (
    <header className="sticky top-0 z-20 border-b border-border bg-background/85 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Link href="/" className="text-lg font-bold tracking-tight">
          Shopfront<span className="text-accent">.</span>
        </Link>
        <nav aria-label="Main" className="flex items-center gap-1">
          <Link href="/" className="rounded-lg px-3 py-2 text-sm font-medium hover:bg-border/60">
            Shop
          </Link>
          <ThemeToggle />
          <CartLink />
        </nav>
      </div>
    </header>
  );
}
