import {
  createPreviewImage,
  PREVIEW_SIZE,
} from "@/components/share/preview-image";
import { optimise } from "@/lib/engine/optimise";
import { formatMoney } from "@/lib/format";
import { loadWorkload } from "@/lib/reports/load-workload";

export const alt = "What this team could save on LLM APIs";
export const size = PREVIEW_SIZE;
export const contentType = "image/png";

/** The savings figure, for link previews on X, LinkedIn, Slack and others. */
export default async function Image({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const workload = await loadWorkload((await params).id);
  if (!workload) return new Response("Report not found", { status: 404 });

  const { annualSavings, currentMonthlyCost, optimisedMonthlyCost } =
    optimise(workload);
  if (annualSavings === 0) {
    return createPreviewImage({
      lead: `${formatMoney(currentMonthlyCost)} a month on LLM APIs`,
      headline: "Nothing to cut",
      footer: "Is your bill this lean? Check it for free.",
    });
  }
  return createPreviewImage({
    lead: "We could save on LLM APIs",
    headline: `${formatMoney(annualSavings)} a year`,
    footer: `${formatMoney(currentMonthlyCost)} a month today, ${formatMoney(optimisedMonthlyCost)} after. Check your own bill for free.`,
  });
}
