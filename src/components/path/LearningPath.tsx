import { useTranslations } from "next-intl";
import { BerryMascot } from "@/components/mascot/BerryMascot";
import { ProgressBar } from "@/components/ui";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/cn";
import type { Section } from "@/lib/content";
import type { Loadout } from "@/lib/cosmetics/catalog";
import type { LessonState } from "@/lib/progress/path";
import { sectionStyles } from "@/lib/section-styles";
import { ScrollToCurrent } from "./ScrollToCurrent";

export type PathUnit = {
  section: Section;
  lessons: { id: string; order: number; title: string; state: LessonState }[];
};

type LearningPathProps = {
  units: PathUnit[];
  /** What Nully is wearing, so the mascot on the path matches the learner's avatar. */
  outfit: Pick<Loadout, "hat" | "eyewear" | "skin">;
};

/** Sideways shift of each bubble, in pixels: the path winds left and right like a trail. */
const WAVE = [0, 48, 80, 48, 0, -48, -80, -48];
const CURRENT_ID = "path-current";

/**
 * The winding learning path on the dashboard: one unit per section, one bubble per lesson.
 * Done lessons show a tick, the current one glows and bounces, later ones are locked. Each
 * lesson's name sits beside its bubble, on the side facing the middle of the path.
 */
export function LearningPath({ units, outfit }: LearningPathProps) {
  const t = useTranslations("Path");
  const tSections = useTranslations("Sections");

  return (
    <div className="flex flex-col gap-12">
      {units.map(({ section, lessons }, unitIndex) => {
        const style = sectionStyles[section];
        const done = lessons.filter((l) => l.state === "done").length;
        const sectionName = tSections(`${section}.name`);
        const unitComplete = lessons.length > 0 && done === lessons.length;

        return (
          <section key={section} aria-labelledby={`unit-${section}`} className="flex flex-col">
            {/* Unit banner: on wider screens it stays at the top while scrolling its lessons */}
            <header
              className={cn(
                "z-10 flex flex-wrap items-center gap-4 rounded-3xl p-5 sm:sticky sm:top-[4.6rem]",
                style.banner,
              )}
            >
              <span
                className="bg-ink/25 flex h-12 min-w-12 items-center justify-center rounded-2xl px-2 font-mono text-lg font-bold"
                aria-hidden
              >
                {style.glyph}
              </span>
              <div className="flex-1">
                <p className="text-sm font-extrabold tracking-wide uppercase">
                  {t("unit", { number: unitIndex + 1 })}
                </p>
                <h2 id={`unit-${section}`} className="text-2xl leading-tight font-black">
                  {sectionName}
                </h2>
                <p className="hidden text-sm font-bold sm:block">
                  {tSections(`${section}.description`)}
                </p>
              </div>
              <div className="flex w-full flex-col gap-1 sm:w-40">
                <span className="text-right text-sm font-extrabold">
                  {t("lessonsDone", { done, total: lessons.length })}
                </span>
                <ProgressBar
                  value={lessons.length ? done / lessons.length : 0}
                  label={sectionName}
                  tone="leaf"
                  className="bg-white/30"
                />
              </div>
            </header>

            {/* The bubbles */}
            <ol className="mt-10 flex flex-col items-center gap-7">
              {lessons.map((lesson, index) => {
                const shift = WAVE[index % WAVE.length];
                return (
                  <li
                    key={lesson.id}
                    className={cn(
                      "relative flex justify-center",
                      // Room for the floating "Start" bubble, so it doesn't sit on the lesson above.
                      lesson.state === "current" && "mt-8",
                    )}
                    style={{ transform: `translateX(${shift}px)` }}
                  >
                    <PathNode
                      lesson={lesson}
                      section={section}
                      // The name goes on the inner side of the curve, where there's the most room.
                      titleSide={shift > 0 ? "left" : "right"}
                      centered={shift === 0}
                      outfit={outfit}
                      labels={{
                        start: t("start"),
                        name: t(`node.${lesson.state}`, { title: lesson.title }),
                      }}
                    />
                  </li>
                );
              })}

              {/* Trophy at the end of each unit */}
              <li className="mt-2 flex flex-col items-center gap-1">
                <span
                  className={cn(
                    "flex h-20 w-20 items-center justify-center rounded-3xl text-4xl",
                    unitComplete
                      ? "bg-sun-400 animate-float shadow-[0_7px_0_var(--color-sun-600)]"
                      : "bg-ink/10 opacity-60 grayscale",
                  )}
                  aria-hidden
                >
                  🏆
                </span>
                <span className="text-ink-soft max-w-56 text-center text-sm font-extrabold">
                  {unitComplete
                    ? t("trophyEarned", { section: sectionName })
                    : t("trophyLocked", { section: sectionName })}
                </span>
              </li>
            </ol>
          </section>
        );
      })}
      <ScrollToCurrent id={CURRENT_ID} />
    </div>
  );
}

function PathNode({
  lesson,
  section,
  titleSide,
  centered,
  outfit,
  labels,
}: {
  lesson: PathUnit["lessons"][number];
  section: Section;
  /** Which side of the bubble the lesson's name is on (toward the middle of the path). */
  titleSide: "left" | "right";
  /** The bubble is in the middle of the path: the least room for the name on phones. */
  centered: boolean;
  outfit: LearningPathProps["outfit"];
  labels: { start: string; name: string };
}) {
  const style = sectionStyles[section];
  const { state } = lesson;

  const bubble = (
    <span
      aria-hidden
      className={cn(
        "relative flex h-20 w-20 shrink-0 items-center justify-center rounded-full pb-1.5 text-2xl font-black",
        "transition duration-150 ease-[cubic-bezier(0.34,1.56,0.64,1)]",
        state === "current" && "h-24 w-24 text-3xl",
        state === "locked"
          ? "text-ink/40 bg-[#e6e0ef] shadow-[inset_0_-7px_0_#cfc6de]"
          : cn(
              style.node,
              "group-hover:-translate-y-1 group-hover:scale-105 group-active:translate-y-0.5",
              "group-focus-visible:outline-css group-focus-visible:outline-3 group-focus-visible:outline-offset-4",
            ),
      )}
    >
      {state === "done" ? "✓" : state === "locked" ? "🔒" : lesson.order}
    </span>
  );

  // Always visible, so learners can see what's ahead (on phones there is no hover).
  const title = (
    <span
      aria-hidden
      className={cn(
        "absolute top-1/2 line-clamp-4 -translate-y-1/2 text-sm leading-tight font-extrabold break-words sm:w-44 sm:text-base sm:leading-tight",
        centered ? "w-24" : "w-32",
        titleSide === "left" ? "right-full mr-4 text-right" : "left-full ml-4",
        state === "current" && "font-black sm:text-lg sm:leading-tight",
        state === "locked" ? "text-ink-soft" : "group-hover:underline",
      )}
    >
      {lesson.title}
    </span>
  );

  if (state === "locked") {
    return (
      <span className="relative flex">
        {bubble}
        {title}
        <span className="sr-only">{labels.name}</span>
      </span>
    );
  }

  return (
    <div className="relative flex flex-col items-center">
      {state === "current" && (
        <>
          {/* "Start" speech bubble */}
          <span
            aria-hidden
            className="animate-float bg-ink pointer-events-none absolute -top-12 z-10 rounded-xl px-3 py-1.5 text-sm font-black tracking-wide whitespace-nowrap text-white uppercase"
          >
            {labels.start}
            <span className="border-t-ink absolute top-full left-1/2 -translate-x-1/2 border-x-8 border-t-8 border-x-transparent" />
          </span>
          {/* Glow ring */}
          <span
            className={cn("absolute -inset-3 animate-pulse rounded-full", style.ring)}
            aria-hidden
          />
          {/* Nully cheering on the other side of the current lesson */}
          <span
            className={cn(
              "absolute top-2 hidden sm:block",
              titleSide === "left" ? "left-full ml-6" : "right-full mr-6",
            )}
            aria-hidden
          >
            <BerryMascot size={64} outfit={outfit} />
          </span>
        </>
      )}
      <Link
        href={`/learn/${lesson.id}`}
        id={state === "current" ? CURRENT_ID : undefined}
        aria-label={labels.name}
        className="group relative flex outline-none"
      >
        {bubble}
        {title}
      </Link>
    </div>
  );
}
