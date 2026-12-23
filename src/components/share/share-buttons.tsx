"use client";

import { useState } from "react";
import { buttonStyles } from "@/components/button-styles";

/** Ways to pass on a link that already exists. */
export function ShareButtons({ url, text }: { url: string; text: string }) {
  const [copied, setCopied] = useState<"yes" | "failed" | null>(null);
  const encodedUrl = encodeURIComponent(url);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied("yes");
    } catch {
      setCopied("failed"); // The browser blocks the clipboard.
    }
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={handleCopy}
          className={buttonStyles.primary}
        >
          Copy link
        </button>
        <a
          href={`https://x.com/intent/post?text=${encodeURIComponent(text)}&url=${encodedUrl}`}
          target="_blank"
          rel="noreferrer"
          className={buttonStyles.secondary}
        >
          Post on X
        </a>
        <a
          href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`}
          target="_blank"
          rel="noreferrer"
          className={buttonStyles.secondary}
        >
          Share on LinkedIn
        </a>
      </div>
      <p role="status" className="wrap-anywhere">
        {copied === "yes" && "Link copied."}
        {copied === "failed" && `Copy this link: ${url}`}
      </p>
    </div>
  );
}
