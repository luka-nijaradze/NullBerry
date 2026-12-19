import { createNavigation } from "next-intl/navigation";
import { routing } from "./routing";

// Drop-in versions of Next.js Link/router that add the current language to URLs automatically.
// Use these instead of "next/link" and "next/navigation" inside the app.
export const { Link, redirect, usePathname, useRouter, getPathname } = createNavigation(routing);
