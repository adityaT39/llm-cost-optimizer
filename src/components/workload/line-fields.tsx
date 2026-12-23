import { MODELS } from "@/lib/catalog/models";
import { TASKS } from "@/lib/catalog/tiers";
import { PROVIDERS } from "@/lib/catalog/types";
import {
  type LineErrors,
  type LineField,
  REQUIREMENTS,
  type SavedLine,
} from "@/lib/workload/schema";
import { NumberField, RadioField, SelectField } from "./fields";

const modelsByProvider = Object.entries(PROVIDERS).map(([id, name]) => ({
  name,
  models: MODELS.filter(({ provider }) => provider === id),
}));

const requirementOptions = Object.entries(REQUIREMENTS).map(
  ([value, text]) => ({ value, ...text }),
);

export const fieldId = (lineIndex: number, field: LineField) =>
  `line-${lineIndex}-${field}`;

export function LineFields({
  index,
  draft,
  errors,
  onChange,
  onRemove,
}: {
  index: number;
  draft: SavedLine;
  errors: LineErrors;
  onChange: (draft: SavedLine) => void;
  /** Left out when this is the only line. */
  onRemove?: () => void;
}) {
  const field = (name: LineField) => ({
    id: fieldId(index, name),
    value: draft[name],
    error: errors[name],
    isGuessed: draft.guessed?.includes(name),
    onChange: (value: string) =>
      onChange({
        ...draft,
        [name]: value,
        // Once the user changes a value, it is theirs.
        guessed: draft.guessed?.filter((guess) => guess !== name),
      }),
  });

  return (
    <section
      aria-labelledby={`line-${index}-title`}
      className="flex flex-col gap-6 rounded-2xl border border-line bg-surface p-4 sm:p-6"
    >
      <div className="flex min-h-11 items-center justify-between gap-4">
        <h2 id={`line-${index}-title`} className="text-lg font-semibold">
          Workload {index + 1}
        </h2>
        {onRemove && (
          <button
            type="button"
            onClick={onRemove}
            className="min-h-11 cursor-pointer px-2 text-muted underline underline-offset-4 hover:text-foreground"
          >
            Remove<span className="sr-only"> workload {index + 1}</span>
          </button>
        )}
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <SelectField
          label="Provider and model you use today"
          {...field("modelId")}
        >
          <option value="">Choose a model</option>
          {modelsByProvider.map(({ name, models }) => (
            <optgroup key={name} label={name}>
              {models.map((model) => (
                <option key={model.id} value={model.id}>
                  {model.name}
                </option>
              ))}
            </optgroup>
          ))}
        </SelectField>
        <SelectField label="Type of task" {...field("task")}>
          {Object.entries(TASKS).map(([task, name]) => (
            <option key={task} value={task}>
              {name}
            </option>
          ))}
        </SelectField>
      </div>

      <div className="grid gap-5 sm:grid-cols-3">
        <NumberField
          label="Requests per month"
          {...field("requestsPerMonth")}
        />
        <NumberField
          label="Input tokens per request"
          hint="On average, with the system prompt. 1,000 tokens is about 750 words."
          {...field("inputTokens")}
        />
        <NumberField
          label="Output tokens per request"
          hint="On average, with any reasoning tokens you pay for."
          {...field("outputTokens")}
        />
      </div>

      <RadioField
        label="Quality you need"
        options={requirementOptions}
        {...field("requirement")}
      />

      <div className="grid gap-5 sm:grid-cols-2">
        <NumberField
          label="Input that repeats in every request"
          suffix="%"
          hint="Such as the system prompt or shared context. Used for caching savings."
          {...field("repeatedPrefixShare")}
        />
        <NumberField
          label="Requests that can wait up to 24 hours"
          suffix="%"
          hint="Such as nightly jobs. Used for batch savings."
          {...field("canWaitShare")}
        />
      </div>
    </section>
  );
}
