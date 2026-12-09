export function Rating({ value }: { value: number }) {
  return (
    <span className="inline-flex items-center gap-1 text-sm text-muted">
      <svg aria-hidden="true" viewBox="0 0 20 20" className="size-4 fill-amber-500">
        <path d="M10 1.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L10 14.9l-5.2 2.7 1-5.8L1.5 7.7l5.9-.9z" />
      </svg>
      <span>
        {value.toFixed(1)}
        <span className="sr-only"> out of 5 stars</span>
      </span>
    </span>
  );
}
