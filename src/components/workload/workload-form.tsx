"use client";

import { useRouter } from "next/navigation";
import { type SubmitEvent, useState } from "react";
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
  const drafts = useWorkload() ?? [EMPTY_LINE];
  // Errors stay hidden until the first attempt, then update as the user types.
  const [showErrors, setShowErrors] = useState(false);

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

  return (
    <form
      noValidate
      onSubmit={handleSubmit}
      aria-label="Your LLM workloads"
      className="flex flex-col gap-4"
    >
      {drafts.map((draft, index) => (
        <LineFields
          // Lines have no identity of their own, and every field is controlled.
          key={index}
          index={index}
          draft={draft}
          errors={showErrors ? errors[index] : {}}
          onChange={(next) => workloadStore.set(drafts.with(index, next))}
          onRemove={
            drafts.length > 1
              ? () => workloadStore.set(drafts.toSpliced(index, 1))
              : undefined
          }
        />
      ))}

      <div className="flex flex-wrap gap-3">
        <button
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
          onClick={() =>
            replaceWith(isUntouched ? EXAMPLE_WORKLOAD : [EMPTY_LINE])
          }
        >
          {isUntouched ? "Fill in an example" : "Clear the form"}
        </button>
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
    </form>
  );
}
