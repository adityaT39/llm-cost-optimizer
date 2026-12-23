"use client";

import { useSyncExternalStore } from "react";
import { workloadStore } from "@/lib/workload/storage";

/** The saved form lines, or null while the server's HTML is still showing. */
export function useWorkload() {
  return useSyncExternalStore(
    workloadStore.subscribe,
    workloadStore.get,
    () => null,
  );
}
