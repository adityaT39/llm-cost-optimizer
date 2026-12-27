import { type SubmitEvent, useEffect, useRef, useState } from "react";
import { buttonStyles } from "@/components/button-styles";
import {
  type IntakeFailure,
  MAX_DESCRIPTION_LENGTH,
} from "@/lib/intake/contract";
import { requestIntake } from "@/lib/intake/request-intake";
import type { SavedLine } from "@/lib/workload/schema";

const PLACEHOLDER =
  "We run a support bot on GPT-4-class models, about 40k chats a month, long system prompt, and a nightly job that tags 200k tickets.";

const USE_THE_FORM = "Fill in the form below instead. Your text is still here.";

const FAILURE_MESSAGES: Record<IntakeFailure, string> = {
  off: `Reading descriptions is turned off right now. ${USE_THE_FORM}`,
  "invalid-description": `Write between 1 and ${MAX_DESCRIPTION_LENGTH.toLocaleString("en-US")} characters about what you run.`,
  limited: `You've used this as often as we allow in an hour. ${USE_THE_FORM}`,
  capped: `We've used today's budget for reading descriptions. It starts again at midnight UTC. ${USE_THE_FORM}`,
  busy: `Too many people are using this right now. ${USE_THE_FORM}`,
  unclear:
    "We couldn't find an LLM workload in that. Say what you use LLMs for and how often, or fill in the form below.",
  failed: `We couldn't read that description. ${USE_THE_FORM}`,
};

type Status =
  | { name: "idle" | "loading" }
  | { name: "done"; lineCount: number }
  | { name: "error"; failure: IntakeFailure };

/** Turns a plain-English description into form lines, which the user then checks. */
export function IntakeBox({
  isReady,
  onLines,
}: {
  /** False until the page can respond to typing. */
  isReady: boolean;
  onLines: (lines: SavedLine[]) => void;
}) {
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState<Status>({ name: "idle" });
  const isOnScreen = useRef(false);
  const isLoading = status.name === "loading";
  const length = description.trim().length;
  const isTooLong = length > MAX_DESCRIPTION_LENGTH;

  useEffect(() => {
    isOnScreen.current = true;
    return () => {
      isOnScreen.current = false;
    };
  }, []);

  async function handleSubmit(event: SubmitEvent) {
    event.preventDefault();
    if (isLoading) return;
    if (description.trim() === "" || isTooLong) {
      setStatus({ name: "error", failure: "invalid-description" });
      return;
    }

    setStatus({ name: "loading" });
    const result = await requestIntake(description);
    if (!isOnScreen.current) {
      // The user moved on. Filling in the form now would change their report unseen.
      setStatus({ name: "idle" });
    } else if (result.ok) {
      onLines(result.lines);
      setStatus({ name: "done", lineCount: result.lines.length });
    } else {
      setStatus({ name: "error", failure: result.failure });
    }
  }

  return (
    <form
      noValidate
      onSubmit={handleSubmit}
      aria-label="Describe your workloads"
      className="flex flex-col gap-3 rounded-2xl border border-line bg-accent-soft p-4 sm:p-6"
    >
      <label htmlFor="description" className="text-lg font-semibold">
        Describe what you run, and we&apos;ll fill in the form
      </label>
      <textarea
        id="description"
        rows={4}
        // Locked while loading too, so the text always matches the answer.
        disabled={!isReady}
        readOnly={isLoading}
        aria-invalid={isTooLong || undefined}
        placeholder={PLACEHOLDER}
        value={description}
        onChange={(event) => setDescription(event.target.value)}
        aria-describedby={`description-hint${isTooLong ? " description-error" : ""}`}
        className="w-full rounded-lg border border-field bg-surface p-3 placeholder:text-muted"
      />
      <p id="description-hint" className="text-sm text-muted">
        We send this text to Google&apos;s Gemini AI to read it, and Google may
        use it to improve its products. Leave out names, passwords and API keys.
      </p>
      {isTooLong && (
        <p id="description-error" className="font-medium text-danger">
          Your text is{" "}
          {(length - MAX_DESCRIPTION_LENGTH).toLocaleString("en-US")} characters
          too long. Shorten it before you continue.
        </p>
      )}
      <button
        type="submit"
        disabled={!isReady}
        aria-disabled={isLoading}
        className={`${buttonStyles.primary} self-start aria-disabled:opacity-70`}
      >
        {isLoading ? "Reading your description…" : "Fill in the form for me"}
      </button>
      <p
        role="status"
        className={`font-medium ${status.name === "error" ? "text-danger" : ""}`}
      >
        {describeStatus(status)}
      </p>
    </form>
  );
}

function describeStatus(status: Status): string | null {
  switch (status.name) {
    case "done":
      return `We filled in ${status.lineCount} ${status.lineCount === 1 ? "workload" : "workloads"} below. Check every value, above all the ones marked "Guessed", and fill in anything we left blank.`;
    case "error":
      return FAILURE_MESSAGES[status.failure];
    default:
      return null;
  }
}
