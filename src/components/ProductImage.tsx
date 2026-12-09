import type { Category } from "@/lib/types";

// Simple line-art glyphs (24x24 viewBox), one per category.
const glyphs: Record<Category, string> = {
  apparel: "M8 3 4 6l2 4 2-1v12h8V9l2 1 2-4-4-3a4 4 0 0 1-8 0z",
  electronics: "M4 15v-3a8 8 0 0 1 16 0v3M4 15a2 2 0 0 1 2-2h1v7H6a2 2 0 0 1-2-2zm16 0a2 2 0 0 0-2-2h-1v7h1a2 2 0 0 0 2-2z",
  home: "M3 11 12 4l9 7M5 10v10h14V10M10 20v-6h4v6",
  accessories: "M6 8h12l1 13H5zM9 8V6a3 3 0 0 1 6 0v2",
  outdoors: "M2 20 9 8l4 6 3-4 6 10z",
};

interface ProductImageProps {
  category: Category;
  hue: number;
  className?: string;
}

/**
 * Generated placeholder artwork: a soft gradient tinted by the product's hue
 * plus a category glyph. No image files or third-party URLs required, and it
 * is purely decorative, so it is hidden from screen readers.
 */
export function ProductImage({ category, hue, className = "" }: ProductImageProps) {
  return (
    <div
      aria-hidden="true"
      className={`grid place-items-center overflow-hidden ${className}`}
      style={{
        background: `linear-gradient(135deg, hsl(${hue} 70% 85%), hsl(${(hue + 40) % 360} 60% 65%))`,
      }}
    >
      <svg
        viewBox="0 0 24 24"
        className="w-1/3 drop-shadow-sm"
        fill="none"
        stroke={`hsl(${hue} 45% 25%)`}
        strokeWidth="1.25"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d={glyphs[category]} />
      </svg>
    </div>
  );
}
