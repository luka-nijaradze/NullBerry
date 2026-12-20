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
 * Done lessons show a tick, the current one glows and bounces, later ones are locked.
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
                className="flex h-12 min-w-12 items-center justify-center rounded-2xl bg-white/25 px-2 font-mono text-lg font-bold"
                aria-hidden
              >
                {style.glyph}
              </span>
              <div className="flex-1">
                <p className="text-sm font-extrabold tracking-wide uppercase opacity-80">
                  {t("unit", { number: unitIndex + 1 })}
                </p>
                <h2 id={`unit-${section}`} className="text-2xl leading-tight font-black">
                  {sectionName}
                </h2>
                <p className="hidden text-sm font-bold opacity-90 sm:block">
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
              {lessons.map((lesson, index) => (
                <li
                  key={lesson.id}
                  className={cn(
                    "relative flex justify-center focus-within:z-30 hover:z-30",
                    // Room for the floating "Start" bubble, so it doesn't sit on the lesson above.
                    lesson.state === "current" && "mt-8",
                  )}
                  style={{ transform: `translateX(${WAVE[index % WAVE.length]}px)` }}
                >
                  <PathNode
                    lesson={lesson}
                    section={section}
                    // Nully sits on the inner side of the curve, so it stays on screen.
                    mascotSide={WAVE[index % WAVE.length] > 0 ? "left" : "right"}
                    tooltipSide={WAVE[index % WAVE.length] > 0 ? "left" : "right"}
                    outfit={outfit}
                    labels={{
                      start: t("start"),
                      name: t(`node.${lesson.state}`, { title: lesson.title }),
                    }}
                  />
                </li>
              ))}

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
  mascotSide,
  tooltipSide,
  outfit,
  labels,
}: {
  lesson: PathUnit["lessons"][number];
  section: Section;
  mascotSide: "left" | "right";
  /** Which side the name tooltip opens on (toward the middle of the path). */
  tooltipSide: "left" | "right";
  outfit: LearningPathProps["outfit"];
  labels: { start: string; name: string };
}) {
  const style = sectionStyles[section];
  const { state } = lesson;

  const bubble = cn(
    "relative flex items-center justify-center rounded-full pb-1.5 text-2xl font-black",
    "transition duration-150 ease-[cubic-bezier(0.34,1.56,0.64,1)]",
    state === "current" ? "h-24 w-24 text-3xl" : "h-20 w-20",
    state === "locked"
      ? "bg-[#e6e0ef] text-ink/40 shadow-[inset_0_-7px_0_#cfc6de]"
      : cn(
          style.node,
          "hover:-translate-y-1 hover:scale-105 active:translate-y-0.5 active:shadow-none",
          "focus-visible:outline-css focus-visible:outline-3 focus-visible:outline-offset-4",
        ),
    state === "done" && "opacity-90",
  );

  const content =
    state === "done" ? (
      "✓"
    ) : state === "locked" ? (
      <span className="text-2xl">🔒</span>
    ) : (
      lesson.order
    );

  // A tooltip with the lesson's name, shown on hover or keyboard focus. It opens beside the
  // bubble (not below it, where the next lesson is).
  const tooltip = (
    <span
      role="tooltip"
      className={cn(
        "bg-ink pointer-events-none absolute top-1/2 z-20 w-max max-w-40 -translate-y-1/2 rounded-xl px-3 py-1.5 text-center text-sm font-bold text-white",
        tooltipSide === "left" ? "right-full mr-3" : "left-full ml-3",
        "opacity-0 transition group-hover:opacity-100 group-focus-visible:opacity-100",
      )}
    >
      {lesson.title}
    </span>
  );

  if (state === "locked") {
    return (
      <span className="group relative" tabIndex={0} aria-label={labels.name}>
        <span className={bubble} aria-hidden>
          {content}
        </span>
        {tooltip}
      </span>
    );
  }

  return (
    <div className="relative flex flex-col items-center">
      {state === "current" && (
        <>
          {/* "Start" speech bubble */}
          <span className="animate-float bg-ink absolute -top-12 z-10 rounded-xl px-3 py-1.5 text-sm font-black tracking-wide whitespace-nowrap text-white uppercase">
            {labels.start}
            <span className="border-t-ink absolute top-full left-1/2 -translate-x-1/2 border-x-8 border-t-8 border-x-transparent" />
          </span>
          {/* Glow ring */}
          <span
            className={cn("absolute -inset-3 animate-pulse rounded-full", style.ring)}
            aria-hidden
          />
          {/* Nully cheering next to the current lesson */}
          <span
            className={cn(
              "absolute top-2 hidden sm:block",
              mascotSide === "left" ? "right-full mr-6" : "left-full ml-6",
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
        className={cn("group", bubble)}
      >
        <span aria-hidden>{content}</span>
        {tooltip}
      </Link>
    </div>
  );
}
