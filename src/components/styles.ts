// Shared Tailwind class strings, so buttons and inputs look the same everywhere
// without introducing a component library.

const buttonBase =
  "inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50";

export const buttonStyles = {
  primary: `${buttonBase} bg-accent text-accent-foreground hover:opacity-90`,
  secondary: `${buttonBase} border border-border bg-surface text-foreground hover:bg-border/60`,
  ghost: `${buttonBase} text-foreground hover:bg-border/60`,
} as const;

export const inputStyles =
  "w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-foreground placeholder:text-muted/70 aria-[invalid=true]:border-danger";

export const labelStyles = "mb-1 block text-sm font-medium";
