import { MAX_WHEEL_PERCENTAGE } from "../contracts/constants";

export interface PercentageControl {
  element: HTMLElement;
  readonly value: number;
  readonly maxAllowed: number;
  setValue(value: number): void;
  setMaxAllowed(maxAllowed: number): void;
  focus(): void;
  destroy(): void;
}

export function createPercentageControl(initialValue: number, initialMaxAllowed: number, onChange: (value: number) => void): PercentageControl {
  const element = document.createElement("div");
  element.className = "percentage-control";
  element.innerHTML = `<div class="percentage-control__heading"><span>Percentage</span><output></output></div><label class="percentage-control__slider-label">Percentage slider<span class="percentage-control__track"><input type="range" min="0" max="100" step="1"></span></label><label class="percentage-control__number-label">Percentage<input class="percentage-control__number" type="number" min="0" max="100" step="1" inputmode="numeric"><span>%</span></label><p class="percentage-control__help"></p>`;
  const range = element.querySelector<HTMLInputElement>('input[type="range"]')!;
  const number = element.querySelector<HTMLInputElement>(".percentage-control__number")!;
  const output = element.querySelector<HTMLOutputElement>("output")!;
  const help = element.querySelector<HTMLParagraphElement>(".percentage-control__help")!;
  let maxAllowed = clamp(initialMaxAllowed);
  let value = Math.min(clamp(initialValue), maxAllowed);
  const render = () => { element.style.setProperty("--percentage-value", `${value}%`); element.style.setProperty("--percentage-maximum", `${maxAllowed}%`); range.value = String(value); number.value = String(value); output.value = `${value}%`; help.textContent = `Maximum available: ${maxAllowed}%`; range.setAttribute("aria-valuemax", String(maxAllowed)); range.setAttribute("aria-valuetext", `${value} percent, maximum available ${maxAllowed} percent`); };
  const apply = (nextValue: number) => { value = Math.min(clamp(nextValue), maxAllowed); render(); onChange(value); };
  const handleRange = () => apply(Number(range.value));
  const handleNumber = () => apply(Number(number.value));
  range.addEventListener("input", handleRange); number.addEventListener("change", handleNumber); number.addEventListener("blur", handleNumber); render();
  return { element, get value() { return value; }, get maxAllowed() { return maxAllowed; }, setValue(next) { value = Math.min(clamp(next), maxAllowed); render(); }, setMaxAllowed(next) { maxAllowed = clamp(next); value = Math.min(value, maxAllowed); render(); }, focus() { range.focus(); }, destroy() { range.removeEventListener("input", handleRange); number.removeEventListener("change", handleNumber); number.removeEventListener("blur", handleNumber); } };
}
function clamp(value: number): number { return Math.max(0, Math.min(MAX_WHEEL_PERCENTAGE, Number.isFinite(value) ? Math.round(value) : 0)); }
