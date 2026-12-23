import type { ComponentProps, ReactNode } from "react";

const controlStyles =
  "min-h-11 w-full rounded-lg border border-field bg-surface px-3 text-base aria-invalid:border-danger aria-invalid:outline-danger";

interface FieldProps {
  id: string;
  label: string;
  /** The AI filled this in without being told the value. */
  isGuessed?: boolean;
  hint?: string;
  error?: string;
}

function GuessedBadge() {
  return (
    <span className="ml-2 rounded bg-guess-soft px-1.5 py-0.5 text-sm font-medium text-guess">
      Guessed
    </span>
  );
}

/** Links a control to its hint and error, so screen readers announce both. */
function describe({ id, hint, error }: FieldProps) {
  const ids = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean);
  return {
    id,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": ids.length > 0 ? ids.join(" ") : undefined,
  };
}

function Field({
  id,
  label,
  isGuessed,
  hint,
  error,
  children,
}: FieldProps & { children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="font-medium">
        {label}
        {isGuessed && <GuessedBadge />}
      </label>
      {children}
      {hint && (
        <p id={`${id}-hint`} className="text-sm text-muted">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className="text-sm font-medium text-danger">
          {error}
        </p>
      )}
    </div>
  );
}

export function NumberField({
  value,
  onChange,
  suffix,
  ...field
}: FieldProps & {
  value: string;
  onChange: (value: string) => void;
  suffix?: string;
}) {
  return (
    <Field {...field}>
      <div className="relative">
        <input
          {...describe(field)}
          type="text"
          inputMode="numeric"
          autoComplete="off"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className={`${controlStyles} tabular-nums`}
        />
        {suffix && (
          <span
            aria-hidden
            className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-muted"
          >
            {suffix}
          </span>
        )}
      </div>
    </Field>
  );
}

export function TextField({
  value,
  onChange,
  type = "text",
  autoComplete,
  maxLength,
  ...field
}: FieldProps & {
  value: string;
  onChange: (value: string) => void;
  type?: "text" | "email";
  autoComplete?: string;
  maxLength?: number;
}) {
  return (
    <Field {...field}>
      <input
        {...describe(field)}
        type={type}
        autoComplete={autoComplete}
        maxLength={maxLength}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className={controlStyles}
      />
    </Field>
  );
}

export function SelectField({
  value,
  onChange,
  children,
  ...field
}: FieldProps & {
  value: string;
  onChange: (value: string) => void;
  children: ComponentProps<"select">["children"];
}) {
  return (
    <Field {...field}>
      <select
        {...describe(field)}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className={controlStyles}
      >
        {children}
      </select>
    </Field>
  );
}

export function RadioField({
  id,
  label,
  isGuessed,
  value,
  onChange,
  options,
}: Omit<FieldProps, "hint" | "error"> & {
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string; description: string }[];
}) {
  return (
    <fieldset>
      <legend className="mb-1.5 font-medium">
        {label}
        {isGuessed && <GuessedBadge />}
      </legend>
      <div className="grid gap-2 sm:grid-cols-3">
        {options.map((option) => (
          <label
            key={option.value}
            className="flex cursor-pointer gap-3 rounded-lg border border-field bg-surface p-3 has-checked:border-accent has-checked:bg-accent-soft has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent"
          >
            <input
              type="radio"
              id={`${id}-${option.value}`}
              name={id}
              value={option.value}
              checked={value === option.value}
              onChange={() => onChange(option.value)}
              className="mt-1 accent-accent"
            />
            <span>
              <span className="block font-medium">{option.label}</span>
              <span className="block text-sm text-muted">
                {option.description}
              </span>
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
