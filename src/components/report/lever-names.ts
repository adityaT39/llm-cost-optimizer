import type { Lever } from "@/lib/engine/types";

export const LEVER_NAMES: Record<Lever, string> = {
  downgrade: "Cheaper model",
  routing: "Routing easy requests",
  caching: "Prompt caching",
  batch: "Batch pricing",
};
