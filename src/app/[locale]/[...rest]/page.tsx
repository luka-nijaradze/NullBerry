import { notFound } from "next/navigation";

// Catches any unknown URL inside /en or /ka (e.g. /ka/nope) and shows our translated
// not-found page instead of Next.js's default English one.
export default function CatchAllPage() {
  notFound();
}
