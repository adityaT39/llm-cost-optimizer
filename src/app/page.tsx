import { WorkloadForm } from "@/components/workload/workload-form";

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-4xl flex-col gap-10 px-4 pt-8 pb-16 sm:px-6 sm:pt-14">
      <div className="flex max-w-2xl flex-col gap-4">
        <h1 className="text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
          Find out what your LLM bill should be
        </h1>
        <p className="text-lg text-muted text-pretty">
          Tell us what you run on LLM APIs. You&apos;ll see what it costs today,
          which cheaper models would do the job, and how much you could save.
        </p>
      </div>
      <WorkloadForm />
    </main>
  );
}
