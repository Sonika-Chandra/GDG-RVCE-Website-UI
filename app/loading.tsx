// Shown by Next.js while a page is still loading (for example on a slow connection).
// The four pipes keep filling in a loop until the page is ready.
import LoadingPipes from "@/components/LoadingPipes";

export default function Loading() {
  return <LoadingPipes mode="wait" />;
}
