import Link from "next/link";
import { buttonStyles } from "@/components/styles";

export default function NotFound() {
  return (
    <div className="py-20 text-center">
      <h1 className="text-3xl font-bold">Page not found</h1>
      <p className="mt-3 text-muted">The page you are looking for doesn&apos;t exist.</p>
      <Link href="/" className={`${buttonStyles.primary} mt-6`}>
        Back to the shop
      </Link>
    </div>
  );
}
