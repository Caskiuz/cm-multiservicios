/**
 * Bounded decoded-frame cache adapted from motion-site-kit (MIT).
 * Compressed frames stay in memory; decoded ImageBitmaps are evicted around the
 * current scroll target. The latest target always wins when scrolling reverses.
 */

type FrameCacheOptions = {
  maxBytes?: number;
  decode?: (blob: Blob) => Promise<ImageBitmap>;
  onFrame?: (index: number) => void;
  onError?: (error: unknown) => void;
};

export async function createFrameCache(
  blobs: Blob[],
  {
    maxBytes = 96 * 1024 * 1024,
    decode = (blob) => createImageBitmap(blob),
    onFrame = () => {},
    onError = () => {},
  }: FrameCacheOptions = {},
) {
  if (!Array.isArray(blobs) || blobs.length === 0) {
    throw new Error("Frame cache needs at least one image");
  }

  const first = await decode(blobs[0]);
  const frameBytes = first.width * first.height * 4;
  const capacity = Math.min(blobs.length, Math.floor(maxBytes / frameBytes));
  if (!Number.isFinite(capacity) || capacity < Math.min(2, blobs.length)) {
    first.close();
    throw new Error("Decoded frame budget cannot hold two frames");
  }

  const cache = new Map<number, ImageBitmap>([[0, first]]);
  let target = 0;
  let running = false;
  let disposed = false;

  function wanted() {
    const indices = [target];
    for (let distance = 1; indices.length < capacity; distance += 1) {
      if (target + distance < blobs.length) indices.push(target + distance);
      if (indices.length < capacity && target - distance >= 0) {
        indices.push(target - distance);
      }
    }
    return indices;
  }

  function dispose() {
    disposed = true;
    cache.forEach((bitmap) => bitmap.close());
    cache.clear();
    blobs.length = 0;
  }

  async function pump() {
    if (running || disposed) return;
    running = true;
    try {
      while (!disposed) {
        const next = wanted().find((index) => !cache.has(index));
        if (next === undefined) break;

        if (cache.size >= capacity) {
          const farthest = [...cache.keys()].sort(
            (a, b) => Math.abs(b - target) - Math.abs(a - target),
          )[0];
          cache.get(farthest)?.close();
          cache.delete(farthest);
        }

        const bitmap = await decode(blobs[next]);
        if (disposed) {
          bitmap.close();
          break;
        }
        if (bitmap.width * bitmap.height * 4 !== frameBytes) {
          bitmap.close();
          throw new Error("Frame dimensions changed within the sequence");
        }
        if (wanted().includes(next)) {
          cache.set(next, bitmap);
          onFrame(next);
        } else {
          bitmap.close();
        }
      }
    } catch (error) {
      dispose();
      onError(error);
    } finally {
      running = false;
    }
  }

  return {
    get: (index: number) => cache.get(index),
    request(index: number) {
      if (disposed) return;
      target = Math.max(0, Math.min(blobs.length - 1, Math.round(index)));
      void pump();
    },
    dispose,
  };
}
