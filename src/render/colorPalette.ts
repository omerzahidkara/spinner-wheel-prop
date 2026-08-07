/**
 * Stable, high-contrast colours for the dense (5+ entry) wheel mode.
 * The golden-angle step spreads successive insertion-order entries around
 * the hue circle without needing any mutable palette state.
 */
const GOLDEN_ANGLE = 137.508;
const BASE_HUE = 212;

export function getWheelColor(index: number): string {
  const hue = ((BASE_HUE + index * GOLDEN_ANGLE) % 360 + 360) % 360;
  const saturation = 64 + (Math.abs(index) % 3) * 4;
  const lightness = 48 + (Math.abs(index) % 2) * 5;

  return `hsl(${hue.toFixed(2)} ${saturation}% ${lightness}%)`;
}
