/** Fetch compressed frames with a small concurrency window. */
export async function preloadBlobs(
  urls: string[],
  concurrency: number,
  signal: AbortSignal,
  onProgress?: (ratio: number) => void,
): Promise<Blob[]> {
  const blobs = new Array<Blob>(urls.length);
  let cursor = 0;
  let done = 0;

  async function worker() {
    while (cursor < urls.length && !signal.aborted) {
      const index = cursor;
      cursor += 1;
      const response = await fetch(urls[index], { signal });
      if (!response.ok) throw new Error(`Frame ${index} failed: ${response.status}`);
      blobs[index] = await response.blob();
      if (signal.aborted) throw signal.reason;
      done += 1;
      onProgress?.(done / urls.length);
    }
  }

  const workers = Array.from(
    { length: Math.min(concurrency, urls.length) },
    () =>
      worker().catch((error) => {
        throw error;
      }),
  );
  const results = await Promise.allSettled(workers);
  const failed = results.find((result) => result.status === "rejected");
  if (failed || signal.aborted) {
    blobs.length = 0;
    throw failed?.reason ?? signal.reason ?? new Error("Preload aborted");
  }
  return blobs;
}
