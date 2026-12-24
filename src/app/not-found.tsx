import Link from "next/link";
import { buttonStyles } from "@/components/button-styles";

export default function NotFound() {
  return (
    <main className="mx-auto flex w-full max-w-4xl flex-col items-start gap-4 px-4 pt-8 pb-16 sm:px-6">
      <h1 className="text-3xl font-semibold tracking-tight">
        This page doesn&apos;t exist
      </h1>
      <p className="text-muted">The link may be old or mistyped.</p>
      <Link href="/" className={buttonStyles.primary}>
        Check your LLM bill
      </Link>
    </main>
  );
}
