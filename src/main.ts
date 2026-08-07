import "./styles/base.css";
import "./styles/layout.css";
import "./styles/wheel.css";
import "./styles/editor.css";
import "./styles/result.css";

import type { ImageResolver, WheelItem, WheelState } from "./contracts/types";
import { addWheelItem, createWheelState, deleteWheelItem, setWheelItemPercentage } from "./domain/wheelState";
import { calculateExistingItemMax, calculateNewItemMax, validateItemName } from "./domain/wheelMath";
import { createSpinPlan } from "./random/spinPlanner";
import { renderWheel } from "./render/wheelRenderer";
import { deleteItem, loadImage, loadWheel, saveItem } from "./storage/wheelRepository";
import { mountAppShell, type AppShell } from "./ui/appShell";
import type { ItemEditorDraft } from "./ui/itemEditor";
import { createResultOverlay } from "./ui/resultOverlay";

interface CachedImage {
  image: HTMLImageElement;
  url: string;
}

const canvas = required<HTMLCanvasElement>("wheel-canvas");
const spinButton = required<HTMLButtonElement>("spin-button");
const resultRoot = required<HTMLElement>("result-overlay-root");
const imageCache = new Map<string, CachedImage>();

let state: WheelState = createWheelState();
let rotation = 0;
let shell: AppShell;
let resultIsOpen = false;
let resizeFrame: number | undefined;

const resolveImage: ImageResolver = (imageKey) => imageCache.get(imageKey)?.image;
const thumbnailUrl = (item: WheelItem): string | undefined => item.imageKey ? imageCache.get(item.imageKey)?.url : undefined;

const resultOverlay = createResultOverlay({
  root: resultRoot,
  imageResolver: (imageKey) => imageCache.get(imageKey)?.url,
  onClose: () => {
    resultIsOpen = false;
    render();
  },
});

shell = mountAppShell({
  getNewItemMax: () => calculateNewItemMax(state.items),
  getExistingItemMax: (itemId) => calculateExistingItemMax(itemId, state.items),
  saveItem: saveDraft,
  deleteItem: removeItem,
  thumbnailUrl,
});

spinButton.addEventListener("click", () => void spin());
window.addEventListener("resize", () => {
  if (resizeFrame !== undefined) return;
  resizeFrame = window.requestAnimationFrame(() => {
    resizeFrame = undefined;
    renderWheel(canvas, state.items, rotation, resolveImage);
  });
});
window.addEventListener("pagehide", disposeImages);

void start();

async function start(): Promise<void> {
  try {
    const persisted = await loadWheel();
    state = createWheelState(persisted.items);
    const imageLoads = await Promise.allSettled(
      state.items.map((item) => item.imageKey ? cacheImage(item.imageKey) : Promise.resolve()),
    );
    if (imageLoads.some((result) => result.status === "rejected")) {
      shell.setStatus("Some saved images could not be loaded. Your wheel entries are still available.", "error");
    }
  } catch (error) {
    state = createWheelState();
    shell.setStatus("Saved wheel data could not be loaded. You can still use this wheel in memory.", "error");
    console.error("Unable to load the saved wheel.", error);
  }
  render();
}

function render(): void {
  shell.update(state.items);
  renderWheel(canvas, state.items, rotation, resolveImage);
  setControlsLocked(state.isSpinning || resultIsOpen);
}

function setControlsLocked(locked: boolean): void {
  spinButton.disabled = locked;
  spinButton.setAttribute("aria-busy", String(state.isSpinning));
  const controls = document.querySelectorAll<HTMLButtonElement>("#add-item-button, #item-list button");
  controls.forEach((control) => { control.disabled = locked || (control.id === "add-item-button" && state.items.length >= 30); });
}

async function saveDraft(draft: ItemEditorDraft): Promise<void> {
  if (state.isSpinning || resultIsOpen) {
    throw new Error("The wheel cannot be edited while a spin result is active.");
  }

  const nameValidation = validateItemName(draft.name);
  if (!nameValidation.valid) throw new Error(nameValidation.message);

  const previous = draft.itemId ? state.items.find((item) => item.id === draft.itemId) : undefined;
  if (draft.itemId && !previous) throw new Error("This entry no longer exists.");

  const id = previous?.id ?? createItemId();
  const imageKey = draft.image instanceof Blob ? `image:${id}` : draft.image === null ? undefined : previous?.imageKey;
  const candidate: WheelItem = {
    id,
    name: draft.name.trim(),
    percentage: draft.percentage,
    ...(imageKey ? { imageKey } : {}),
    createdAt: previous?.createdAt ?? Date.now(),
  };

  const nextState = previous
    ? replaceExistingItem(previous.id, candidate)
    : addWheelItem(state, candidate);

  await saveItem(candidate, draft.image instanceof Blob ? draft.image : undefined);
  if (previous?.imageKey && previous.imageKey !== candidate.imageKey) releaseImage(previous.imageKey);
  state = nextState;
  if (candidate.imageKey) await cacheImage(candidate.imageKey);
  render();
}

async function removeItem(itemId: string): Promise<void> {
  if (state.isSpinning || resultIsOpen) return;
  const item = state.items.find((candidate) => candidate.id === itemId);
  if (!item) return;

  await deleteItem(itemId);
  if (item.imageKey) releaseImage(item.imageKey);
  state = deleteWheelItem(state, itemId);
  render();
}

async function spin(): Promise<void> {
  if (state.isSpinning || resultIsOpen) return;

  let plan;
  try {
    plan = createSpinPlan(state.items, rotation);
  } catch (error) {
    shell.setStatus("This wheel cannot spin until its percentages are valid.", "error");
    console.error("Unable to create spin plan.", error);
    return;
  }

  state = { ...state, isSpinning: true, selectedResult: null };
  render();
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  await animateRotation(rotation, plan.finalRotation, reducedMotion ? 500 : plan.durationMs);
  rotation = plan.finalRotation;
  state = { ...state, isSpinning: false, selectedResult: plan.result };
  resultIsOpen = true;
  render();
  resultOverlay.show(plan.result, state.items);
}

function animateRotation(from: number, to: number, durationMs: number): Promise<void> {
  return new Promise((resolve) => {
    const startedAt = performance.now();
    const frame = (now: number): void => {
      const progress = Math.min(1, (now - startedAt) / durationMs);
      const eased = 1 - (1 - progress) ** 4;
      rotation = from + (to - from) * eased;
      renderWheel(canvas, state.items, rotation, resolveImage);
      if (progress < 1) {
        window.requestAnimationFrame(frame);
      } else {
        resolve();
      }
    };
    window.requestAnimationFrame(frame);
  });
}

async function cacheImage(imageKey: string): Promise<void> {
  if (imageCache.has(imageKey)) return;
  const blob = await loadImage(imageKey);
  if (!blob) return;
  const url = URL.createObjectURL(blob);
  const image = new Image();
  image.decoding = "async";
  await new Promise<void>((resolve) => {
    image.onload = () => resolve();
    image.onerror = () => resolve();
    image.src = url;
  });
  if (image.naturalWidth > 0) {
    imageCache.set(imageKey, { image, url });
  } else {
    URL.revokeObjectURL(url);
  }
}

function releaseImage(imageKey: string): void {
  const cached = imageCache.get(imageKey);
  if (!cached) return;
  URL.revokeObjectURL(cached.url);
  imageCache.delete(imageKey);
}

function disposeImages(): void {
  for (const imageKey of imageCache.keys()) releaseImage(imageKey);
}

function createItemId(): string {
  if (typeof crypto.randomUUID === "function") return crypto.randomUUID();
  const values = new Uint32Array(4);
  crypto.getRandomValues(values);
  return Array.from(values, (value) => value.toString(16)).join("-");
}

function replaceExistingItem(itemId: string, replacement: WheelItem): WheelState {
  const percentageUpdated = setWheelItemPercentage(state, itemId, replacement.percentage);
  return {
    ...percentageUpdated,
    items: percentageUpdated.items.map((item) => item.id === itemId ? replacement : item),
  };
}

function required<T extends HTMLElement>(id: string): T {
  const element = document.getElementById(id);
  if (!element) throw new Error(`Missing required element: #${id}`);
  return element as T;
}
