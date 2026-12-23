const base =
  "inline-flex min-h-11 cursor-pointer items-center justify-center rounded-lg px-5 font-medium";

/** Shared by buttons and by links that look like buttons. */
export const buttonStyles = {
  primary: `${base} bg-accent text-on-accent hover:opacity-90`,
  secondary: `${base} border border-field bg-surface hover:border-foreground`,
};
