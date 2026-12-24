"use client";

import { useRouter } from "next/navigation";
import { type SubmitEvent, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { buttonStyles } from "@/components/button-styles";
import { IntakeBox } from "@/components/intake/intake-box";
import { EMPTY_LINE, EXAMPLE_WORKLOAD } from "@/lib/workload/drafts";
import {
  type LineErrors,
  type LineField,
  MAX_LINES,
  parseLine,
  type SavedLine,
} from "@/lib/workload/schema";
import { workloadStore } from "@/lib/workload/storage";
import { fieldId, LineFields } from "./line-fields";
import { useWorkload } from "./use-workload";

const findErrors = (drafts: SavedLine[]): LineErrors[] =>
  drafts.map((draft) => {
    const result = parseLine(draft);
    return result.ok ? {} : result.errors;
  });

const isEmptyForm = (drafts: SavedLine[]) =>
  JSON.stringify(drafts) === JSON.stringify([EMPTY_LINE]);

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
  const [previousDrafts, setPreviousDrafts] = useState<SavedLine[] | null>(
    null,
  );
  const addButton = useRef<HTMLButtonElement>(null);

  const errors = findErrors(drafts);
  const isUntouched = isEmptyForm(drafts);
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

  function replaceWith(next: SavedLine[]) {
    workloadStore.set(next);
    setShowErrors(false);
  }

  /** Swaps every line at once, and lets the user take that back. */
  function replaceAll(next: SavedLine[]) {
    // Read fresh, because the user may have typed while the AI was working.
    const current = workloadStore.get();
    setPreviousDrafts(isEmptyForm(current) ? null : current);
    replaceWith(next);
  }

  function removeLine(index: number) {
    // Renders right away, because the button to focus may still be disabled.
    flushSync(() => {
      setPreviousDrafts(drafts);
      workloadStore.set(drafts.toSpliced(index, 1));
    });
    // The button that had focus is gone, so keyboard users need a new place.
    addButton.current?.focus();
  }

  function addLine() {
    flushSync(() => replaceWith([...drafts, EMPTY_LINE]));
    document.getElementById(fieldId(drafts.length, "modelId"))?.focus();
  }

  return (
    <div className="flex flex-col gap-10">
      <IntakeBox isReady={savedDrafts !== null} onLines={replaceAll} />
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
              onClick={addLine}
            >
              Add another workload
            </button>
            <button
              type="button"
              className={buttonStyles.secondary}
              onClick={() =>
                replaceAll(isUntouched ? EXAMPLE_WORKLOAD : [EMPTY_LINE])
              }
            >
              {isUntouched ? "Fill in an example" : "Clear the form"}
            </button>
            {previousDrafts && (
              <button
                type="button"
                className={buttonStyles.secondary}
                onClick={() => replaceAll(previousDrafts)}
              >
                Undo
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
              What you enter in this form stays in your browser unless you save
              or share the report. No login or email needed.
            </p>
          </div>
        </fieldset>
      </form>
    </div>
  );
}
