import type { Check } from "@/lib/content/schema";
import { evaluateChecks } from "./evaluate";
import type { CheckOutcome, Fact } from "./types";

/*
 * The preview iframe reports back to our page with window.postMessage.
 * Every message carries a tag and the id of the check run, so we ignore anything else
 * (old runs, browser extensions, other frames).
 *
 * Honest limit: learner code runs in the same iframe and could fake a message. That's
 * acceptable for a learning app — cheating only cheats yourself — and XP is still
 * decided on the server.
 */
export const CHECKER_MESSAGE_SOURCE = "codestreak-checker";

/** How long JS code may run before we stop it (infinite loops!). */
export const JS_TIMEOUT_MS = 2000;

export type CheckerPayload =
  | { type: "facts"; facts: Fact[] }
  | { type: "codeError"; error: string }
  | { type: "timeout" }
  | { type: "error"; error: string };

export type CheckerMessage = {
  source: typeof CHECKER_MESSAGE_SOURCE;
  runId: string;
} & CheckerPayload;

/** Returns the payload if `data` is a checker message for this run, otherwise null. */
export function parseCheckerMessage(data: unknown, runId: string): CheckerPayload | null {
  if (typeof data !== "object" || data === null) return null;
  const message = data as Partial<CheckerMessage>;
  if (message.source !== CHECKER_MESSAGE_SOURCE || message.runId !== runId) return null;

  switch (message.type) {
    case "facts":
      return Array.isArray(message.facts) ? { type: "facts", facts: message.facts } : null;
    case "codeError":
    case "error":
      return { type: message.type, error: String(message.error ?? "") };
    case "timeout":
      return { type: "timeout" };
    default:
      return null;
  }
}

/** Turns what the preview reported into the final outcome shown to the learner. */
export function toOutcome(checks: Check[], payload: CheckerPayload): CheckOutcome {
  switch (payload.type) {
    case "facts":
      return evaluateChecks(checks, payload.facts);
    case "codeError":
      return { status: "codeError", error: payload.error };
    case "timeout":
      return { status: "timeout" };
    case "error":
      return { status: "error", error: payload.error };
  }
}
