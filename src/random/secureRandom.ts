/**
 * Returns a cryptographically secure unit value in the half-open interval
 * [0, 1). Dividing a uint32 by 2^32 preserves one-to-one buckets.
 */
export function secureRandomUnit(): number {
  const values = new Uint32Array(1);
  globalThis.crypto.getRandomValues(values);
  return values[0] / 0x1_0000_0000;
}
