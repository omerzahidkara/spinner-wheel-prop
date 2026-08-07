/** A user-created entry. PASS is derived and is never persisted as an item. */
export interface WheelItem {
  id: string;
  name: string;
  percentage: number;
  imageKey?: string;
  createdAt: number;
}

export type WheelResult =
  | { type: "item"; itemId: string }
  | { type: "pass" };

export interface WheelState {
  items: WheelItem[];
  isSpinning: boolean;
  selectedResult: WheelResult | null;
}

/** A preselected result and final absolute rotation for one spin animation. */
export interface SpinPlan {
  result: WheelResult;
  targetAngle: number;
  finalRotation: number;
  extraTurns: number;
  durationMs: number;
}

export interface ValidationResult {
  valid: boolean;
  message?: string;
  maxAllowed?: number;
}

/** The one current wheel returned by the persistence boundary. */
export interface PersistedWheel {
  items: WheelItem[];
}

export type ImageResolver = (imageKey: string) => CanvasImageSource | undefined;

