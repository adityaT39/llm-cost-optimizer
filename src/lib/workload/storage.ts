import { z } from "zod";
import { EMPTY_LINE } from "./drafts";
import {
  lineFieldSchema,
  MAX_LINES,
  type SavedLine,
  workloadLineSchema,
} from "./schema";

const STORAGE_KEY = "overtoken:workload";

const text = z.string();
/** Checks lines from storage or the server. They may still be incomplete. */
export const savedLinesSchema = z
  .array(
    z.object({
      modelId: text,
      requestsPerMonth: text,
      inputTokens: text,
      outputTokens: text,
      task: workloadLineSchema.shape.task,
      requirement: workloadLineSchema.shape.requirement,
      repeatedPrefixShare: text,
      canWaitShare: text,
      guessed: z.array(lineFieldSchema).optional(),
    }),
  )
  .min(1)
  .max(MAX_LINES) satisfies z.ZodType<SavedLine[]>;

const FIRST_VISIT: SavedLine[] = [EMPTY_LINE];

/** Turns saved text back into form lines. Anything unreadable starts a new form. */
export function restoreDrafts(saved: string | null): SavedLine[] {
  if (saved === null) return FIRST_VISIT;
  try {
    return savedLinesSchema.parse(JSON.parse(saved));
  } catch {
    return FIRST_VISIT;
  }
}

/** Null until the first read, because the server can't see the browser's storage. */
let drafts: SavedLine[] | null = null;
const listeners = new Set<() => void>();

function readStorage(): string | null {
  try {
    return localStorage.getItem(STORAGE_KEY);
  } catch {
    return null; // The browser blocks storage. The form still works until a reload.
  }
}

function notify() {
  listeners.forEach((listener) => listener());
}

function handleChangeInAnotherTab({ key, newValue }: StorageEvent) {
  if (key !== STORAGE_KEY) return;
  drafts = restoreDrafts(newValue);
  notify();
}

/** The form's lines, kept in the browser. The shape matches useSyncExternalStore. */
export const workloadStore = {
  get(): SavedLine[] {
    drafts ??= restoreDrafts(readStorage());
    return drafts;
  },

  set(next: SavedLine[]) {
    drafts = next;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Storage is blocked or full. The lines stay in memory for this visit.
    }
    notify();
  },

  subscribe(listener: () => void) {
    if (listeners.size === 0) {
      window.addEventListener("storage", handleChangeInAnotherTab);
    }
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
      if (listeners.size === 0) {
        window.removeEventListener("storage", handleChangeInAnotherTab);
      }
    };
  },
};
