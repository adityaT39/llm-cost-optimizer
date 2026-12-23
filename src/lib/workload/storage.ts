import { z } from "zod";
import { EMPTY_LINE } from "./drafts";
import { type LineDraft, MAX_LINES, workloadLineSchema } from "./schema";

const STORAGE_KEY = "overtoken:workload";

const text = z.string();
const savedDraftsSchema = z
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
    } satisfies Record<keyof LineDraft, z.ZodType<string>>),
  )
  .min(1)
  .max(MAX_LINES);

const FIRST_VISIT: LineDraft[] = [EMPTY_LINE];

/** Turns saved text back into form lines. Anything unreadable starts a new form. */
export function restoreDrafts(saved: string | null): LineDraft[] {
  if (saved === null) return FIRST_VISIT;
  try {
    return savedDraftsSchema.parse(JSON.parse(saved));
  } catch {
    return FIRST_VISIT;
  }
}

/** Null until the first read, because the server can't see the browser's storage. */
let drafts: LineDraft[] | null = null;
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
  get(): LineDraft[] {
    drafts ??= restoreDrafts(readStorage());
    return drafts;
  },

  set(next: LineDraft[]) {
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
