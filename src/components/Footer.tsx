export function Footer() {
  return (
    <footer className="mt-16 border-t border-border">
      <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-8 text-sm text-muted sm:flex-row sm:justify-between sm:px-6">
        <p>Shopfront is a demo store. No real orders or payments are processed.</p>
        <p>
          <a
            href="https://github.com/OzgurVatandas/shopfront-next"
            className="underline underline-offset-4 hover:text-foreground"
          >
            Source on GitHub
          </a>
        </p>
      </div>
    </footer>
  );
}
