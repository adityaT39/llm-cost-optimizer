export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col justify-center gap-6 px-6 py-16">
      <h1 className="text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
        Find out what your LLM bill should be
      </h1>
      <p className="text-lg text-muted text-pretty">
        Describe what you run on LLM APIs, and see what it costs today and how
        to cut it. Free, with no login.
      </p>
      <p>The calculator is being built this week.</p>
    </main>
  );
}
