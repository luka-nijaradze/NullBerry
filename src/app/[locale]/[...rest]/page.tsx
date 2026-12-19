import { notFound } from "next/navigation";

// This route only ever shows "not found", so tell Next.js not to check it for instant
// navigation (that dev check renders the page, and a guaranteed 404 always "fails" it).
export const instant = false;

// Catches any unknown URL inside /en or /ka (e.g. /ka/nope) and shows our translated
// not-found page instead of Next.js's default English one.
export default function CatchAllPage() {
  notFound();
}
