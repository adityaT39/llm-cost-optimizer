import {
  createPreviewImage,
  PREVIEW_SIZE,
} from "@/components/share/preview-image";

export const alt = "Overtoken: find out what your LLM bill should be";
export const size = PREVIEW_SIZE;
export const contentType = "image/png";

export default function Image() {
  return createPreviewImage({
    lead: "Find out what your",
    headline: "LLM bill should be",
    footer: "Free, with no login",
  });
}
