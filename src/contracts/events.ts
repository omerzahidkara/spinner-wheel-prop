import type { WheelItem, WheelResult } from "./types";

export const WHEEL_EVENTS = {
  itemsChanged: "wheel:items-changed",
  spinStarted: "wheel:spin-started",
  spinFinished: "wheel:spin-finished",
  statusChanged: "wheel:status-changed",
} as const;

export interface WheelEventDetailMap {
  [WHEEL_EVENTS.itemsChanged]: { items: WheelItem[] };
  [WHEEL_EVENTS.spinStarted]: undefined;
  [WHEEL_EVENTS.spinFinished]: { result: WheelResult };
  [WHEEL_EVENTS.statusChanged]: { message: string; kind: "error" | "info" };
}

