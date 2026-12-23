"use client";

import { useRouter } from "next/navigation";
import { type SubmitEvent, useRef, useState } from "react";
import { buttonStyles } from "@/components/button-styles";
import { EMPTY_LINE, EXAMPLE_WORKLOAD } from "@/lib/workload/drafts";
import {
  type LineDraft,
  type LineErrors,
  type LineField,
  MAX_LINES,
  parseLine,
} from "@/lib/workload/schema";
import { workloadStore } from "@/lib/workload/storage";
import { fieldId, LineFields } from "./line-fields";
import { useWorkload } from "./use-workload";

const findErrors = (drafts: LineDraft[]): LineErrors[] =>
  drafts.map((draft) => {
    const result = parseLine(draft);
    return result.ok ? {} : result.errors;
  });

function focusFirstError(errors: LineErrors[]) {
  const line = errors.findIndex((lineErrors) => Object.keys(lineErrors).length);
  const [field] = Object.keys(errors[line]) as LineField[];
  document.getElementById(fieldId(line, field))?.focus();
}

export function WorkloadForm() {
  const router = useRouter();
  const savedDrafts = useWorkload();
  const drafts = savedDrafts ?? [EMPTY_LINE];
  // Errors stay hidden until the first attempt, then update as the user types.
  const [showErrors, setShowErrors] = useState(false);
  const [clearedDrafts, setClearedDrafts] = useState<LineDraft[] | null>(null);
  const addButton = useRef<HTMLButtonElement>(null);

  const errors = findErrors(drafts);
  const isUntouched = JSON.stringify(drafts) === JSON.stringify([EMPTY_LINE]);
  const errorCount = errors.flatMap((line) => Object.keys(line)).length;

  function handleSubmit(event: SubmitEvent) {
    event.preventDefault();
    if (errorCount === 0) {
      router.push("/results");
      return;
    }
    setShowErrors(true);
    focusFirstError(errors);
  }

  function replaceWith(next: LineDraft[]) {
    workloadStore.set(next);
    setShowErrors(false);
  }

  function removeLine(index: number) {
    workloadStore.set(drafts.toSpliced(index, 1));
    // The button that had focus is gone, so keyboard users need a new place.
    addButton.current?.focus();
  }

  function clear() {
    setClearedDrafts(drafts);
    replaceWith([EMPTY_LINE]);
  }

  return (
    <form noValidate onSubmit={handleSubmit} aria-label="Your LLM workloads">
      {/* Typing before the page is ready would be lost, so fields wait for it. */}
      <fieldset
        disabled={savedDrafts === null}
        className="flex min-w-0 flex-col gap-4"
      >
        {drafts.map((draft, index) => (
          <LineFields
            // Lines have no identity of their own, and every field is controlled.
            key={index}
            index={index}
            draft={draft}
            errors={showErrors ? errors[index] : {}}
            onChange={(next) => workloadStore.set(drafts.with(index, next))}
            onRemove={drafts.length > 1 ? () => removeLine(index) : undefined}
          />
        ))}

        <div className="flex flex-wrap gap-3">
          <button
            ref={addButton}
            type="button"
            className={buttonStyles.secondary}
            disabled={drafts.length >= MAX_LINES}
            onClick={() => replaceWith([...drafts, EMPTY_LINE])}
          >
            Add another workload
          </button>
          <button
            type="button"
            className={buttonStyles.secondary}
            onClick={isUntouched ? () => replaceWith(EXAMPLE_WORKLOAD) : clear}
          >
            {isUntouched ? "Fill in an example" : "Clear the form"}
          </button>
          {isUntouched && clearedDrafts && (
            <button
              type="button"
              className={buttonStyles.secondary}
              onClick={() => replaceWith(clearedDrafts)}
            >
              Undo clear
            </button>
          )}
        </div>

        <div className="flex flex-col items-start gap-3 pt-4">
          <p role="alert" className="font-medium text-danger empty:hidden">
            {showErrors && errorCount > 0
              ? `Fix ${errorCount} ${errorCount === 1 ? "answer" : "answers"} above to see your report.`
              : null}
          </p>
          <button type="submit" className={`${buttonStyles.primary} text-lg`}>
            Show my savings
          </button>
          <p className="text-sm text-muted">
            Your numbers stay in this browser. No login or email needed.
          </p>
        </div>
      </fieldset>
    </form>
  );
}
