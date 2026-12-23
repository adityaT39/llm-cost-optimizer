import Link from "next/link";

export function SiteHeader() {
  return (
    <header className="mx-auto w-full max-w-4xl px-4 py-5 sm:px-6">
      <Link href="/" className="text-lg font-semibold tracking-tight">
        Overtoken
      </Link>
    </header>
  );
}
