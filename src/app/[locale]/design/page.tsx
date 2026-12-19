import { notFound } from "next/navigation";
import { BerryMascot, type MascotMood } from "@/components/mascot/BerryMascot";
import { ProfileAvatar } from "@/components/profile/ProfileAvatar";
import { ProfileCard } from "@/components/profile/ProfileCard";
import { DEFAULT_LOADOUT, getCosmeticsBySlot } from "@/lib/cosmetics/catalog";
import { Badge, Button, Card, ProgressBar } from "@/components/ui";
import { cn } from "@/lib/cn";

/*
 * Living style guide: every building block of the design on one page.
 * Only available in development (`npm run dev` → /en/design). It's a tool for building
 * the app, not a page for learners, so it isn't translated.
 */
export const metadata = { title: "Design system" };

const SWATCHES = [
  ["flame-500", "bg-flame-500"],
  ["flame-700", "bg-flame-700"],
  ["sun-400", "bg-sun-400"],
  ["html", "bg-html"],
  ["css", "bg-css"],
  ["js", "bg-js"],
  ["leaf", "bg-leaf"],
  ["berry", "bg-berry"],
  ["ink", "bg-ink"],
  ["cream", "bg-cream"],
] as const;

const MOODS: MascotMood[] = ["happy", "excited", "sleepy"];

export default function DesignPage() {
  if (process.env.NODE_ENV === "production") notFound();

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-12 px-5 py-12">
      <h1 className="text-5xl font-black">Design system</h1>

      <Section title="Colours">
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-5">
          {SWATCHES.map(([name, bg]) => (
            <div key={name} className="flex flex-col gap-2">
              <div className={cn("border-line h-16 rounded-2xl border-2", bg)} />
              <code className="text-ink-soft text-sm font-bold">{name}</code>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Typography">
        <p className="text-6xl font-black">Heading 900</p>
        <p className="text-3xl font-extrabold">Subheading 800</p>
        <p className="text-lg">Body text in Nunito — ქართული ტექსტი Noto Sans Georgian-ით.</p>
        <code className="bg-ink text-sun-400 rounded-lg px-2 py-1 font-mono text-sm">
          {"const streak = 7;"}
        </code>
      </Section>

      <Section title="Buttons (press them!)">
        <div className="flex flex-wrap items-center gap-4">
          <Button>Primary</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="success">Check answer</Button>
          <Button variant="ghost">Ghost</Button>
          <Button size="sm">Small</Button>
          <Button size="lg">Large</Button>
          <Button disabled>Disabled</Button>
        </div>
      </Section>

      <Section title="Badges">
        <div className="flex flex-wrap gap-3">
          <Badge tone="flame">🔥 7 days</Badge>
          <Badge tone="sun">⭐ +20 XP</Badge>
          <Badge tone="leaf">✓ Completed</Badge>
          <Badge tone="html">HTML</Badge>
          <Badge tone="css">CSS</Badge>
          <Badge tone="js">JavaScript</Badge>
        </div>
      </Section>

      <Section title="Progress bars">
        <div className="flex max-w-md flex-col gap-4">
          <ProgressBar value={0.25} label="XP" tone="sun" />
          <ProgressBar value={0.6} label="Lesson" tone="flame" />
          <ProgressBar value={1} label="Goal" tone="leaf" />
        </div>
      </Section>

      <Section title="Mascot: Nully">
        <div className="flex flex-wrap items-end gap-10">
          {MOODS.map((mood) => (
            <div key={mood} className="flex flex-col items-center gap-2">
              <BerryMascot mood={mood} size={110} />
              <code className="text-ink-soft text-sm font-bold">{mood}</code>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Cosmetics: hats, glasses, skins">
        <div className="flex flex-wrap items-end gap-6">
          {getCosmeticsBySlot("hat").map((item) => (
            <BerryMascot key={item.id} size={70} animated={false} outfit={{ hat: item.id }} />
          ))}
          {getCosmeticsBySlot("eyewear").map((item) => (
            <BerryMascot key={item.id} size={70} animated={false} outfit={{ eyewear: item.id }} />
          ))}
          {getCosmeticsBySlot("skin").map((item) => (
            <BerryMascot key={item.id} size={70} animated={false} outfit={{ skin: item.id }} />
          ))}
        </div>
      </Section>

      <Section title="Cosmetics: avatar frames">
        <div className="flex flex-wrap items-center gap-6">
          {getCosmeticsBySlot("frame").map((item) => (
            <ProfileAvatar
              key={item.id}
              loadout={{ ...DEFAULT_LOADOUT, frame: item.id }}
              size={72}
            />
          ))}
        </div>
      </Section>

      <Section title="Cosmetics: profile card (level 8 loadout)">
        <ProfileCard
          displayName="Nino Beridze"
          locale="en"
          levelLabel="Level 8"
          loadout={{
            hat: "hat-crown",
            eyewear: "eyewear-shades",
            skin: "skin-galaxy",
            frame: "frame-legend",
            banner: "banner-galaxy",
            title: "title-berry-legend",
          }}
        />
      </Section>

      <Section title="Cards">
        <div className="grid gap-6 sm:grid-cols-2">
          <Card>
            <h3 className="text-xl font-black">Card</h3>
            <p className="text-ink-soft">White, thick border, sticker shadow.</p>
          </Card>
          <Card className="animate-pop">
            <h3 className="text-xl font-black">Pops in</h3>
            <p className="text-ink-soft">
              Uses <code>animate-pop</code>.
            </p>
          </Card>
        </div>
      </Section>
    </main>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-4">
      <h2 className="text-2xl font-black">{title}</h2>
      {children}
    </section>
  );
}
