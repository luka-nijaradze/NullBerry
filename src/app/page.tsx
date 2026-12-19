import { siteConfig } from "@/lib/site";

// Temporary home page. The real landing page comes in a later step (with translations).
export default function Home() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-4 p-8 text-center">
      <h1 className="text-4xl font-bold tracking-tight">{siteConfig.name} 🔥</h1>
      <p className="max-w-md text-lg text-zinc-600 dark:text-zinc-400">{siteConfig.description}</p>
    </main>
  );
}
