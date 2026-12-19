/*
 * The learning path: lessons unlock one at a time, in course order.
 *
 * A lesson is open when it is the very first lesson, when the lesson before it is done,
 * or when the learner already finished it (so old progress never gets locked again).
 * Plain functions with no server code, so the rules are easy to test.
 */

export type LessonState = "done" | "current" | "open" | "locked";

/**
 * The state of every lesson. "current" is the first open lesson that isn't done yet:
 * the one the path points at. Other open, unfinished lessons are "open".
 */
export function getLessonStates(
  lessonIds: readonly string[],
  completed: ReadonlySet<string>,
): Map<string, LessonState> {
  const states = new Map<string, LessonState>();
  let currentFound = false;
  lessonIds.forEach((id, index) => {
    if (completed.has(id)) {
      states.set(id, "done");
      return;
    }
    const open = index === 0 || completed.has(lessonIds[index - 1]);
    if (!open) {
      states.set(id, "locked");
    } else if (!currentFound) {
      states.set(id, "current");
      currentFound = true;
    } else {
      states.set(id, "open");
    }
  });
  return states;
}

/** True when the learner may open this lesson. Unknown ids are never unlocked. */
export function isLessonUnlocked(
  lessonIds: readonly string[],
  completed: ReadonlySet<string>,
  id: string,
): boolean {
  const index = lessonIds.indexOf(id);
  if (index === -1) return false;
  return index === 0 || completed.has(id) || completed.has(lessonIds[index - 1]);
}
