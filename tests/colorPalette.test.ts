import { getWheelColor } from "../src/render/colorPalette";

function assert(condition: boolean, message: string): void {
  if (!condition) throw new Error(message);
}

const first = getWheelColor(0);
assert(first === getWheelColor(0), "A palette colour must be stable for its index.");
assert(first !== getWheelColor(1), "Adjacent palette indices must not share a colour.");
assert(/^hsl\(\d+\.\d{2} \d+% \d+%\)$/.test(getWheelColor(29)), "Palette values must be CSS HSL colours.");
