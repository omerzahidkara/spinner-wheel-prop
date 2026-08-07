import {
  DEGREES_PER_PERCENTAGE_POINT,
  SPIN_DURATION_MS_MAX,
  SPIN_DURATION_MS_MIN,
  SPIN_EXTRA_TURNS_MAX,
  SPIN_EXTRA_TURNS_MIN,
} from "../contracts/constants";
import type { SpinPlan, WheelItem, WheelResult } from "../contracts/types";
import { calculatePassPercentage } from "../domain/wheelMath";
import { secureRandomUnit } from "./secureRandom";

export type RandomUnitSource = () => number;

/** Maps a fixed half-open wheel coordinate to an item sector or derived PASS. */
export function resultAtUnitCoordinate(
  items: readonly WheelItem[],
  unitCoordinate: number,
): WheelResult {
  if (!Number.isFinite(unitCoordinate) || unitCoordinate < 0 || unitCoordinate >= 1) {
    throw new RangeError("Wheel coordinate must be in the range [0, 1).");
  }
  assertValidWheelGeometry(items);

  const coordinatePercentage = unitCoordinate * 100;
  let sectorEnd = 0;
  for (const item of items) {
    sectorEnd += item.percentage;
    if (item.percentage > 0 && coordinatePercentage < sectorEnd) {
      return { type: "item", itemId: item.id };
    }
  }

  if (coordinatePercentage < 100 && calculatePassPercentage(items) > 0) {
    return { type: "pass" };
  }

  throw new RangeError("Wheel items must occupy no more than 100%.");
}

/** Calculates an absolute, clockwise final rotation that aligns the chosen coordinate to 12 o'clock. */
export function finalRotationForTarget(
  currentRotation: number,
  targetAngle: number,
  extraTurns: number,
): number {
  if (!Number.isFinite(currentRotation) || !Number.isFinite(targetAngle)) {
    throw new RangeError("Rotation and target angle must be finite.");
  }
  if (!Number.isInteger(extraTurns) || extraTurns < 0) {
    throw new RangeError("Extra turns must be a non-negative integer.");
  }

  const fullTurnRadians = Math.PI * 2;
  const targetRotation = -targetAngle;
  const clockwiseDelta = ((targetRotation - currentRotation) % fullTurnRadians + fullTurnRadians) % fullTurnRadians;
  return currentRotation + clockwiseDelta + extraTurns * fullTurnRadians;
}

/**
 * Preselects a result and exact target angle before animation begins. The
 * optional source keeps tests deterministic; production defaults to Web Crypto.
 */
export function createSpinPlan(
  items: readonly WheelItem[],
  currentRotation: number,
  randomUnit: RandomUnitSource = secureRandomUnit,
): SpinPlan {
  const unitCoordinate = readUnit(randomUnit);
  const result = resultAtUnitCoordinate(items, unitCoordinate);
  const targetAngle = unitCoordinate * 100 * DEGREES_PER_PERCENTAGE_POINT * (Math.PI / 180);
  const extraTurns = randomInteger(SPIN_EXTRA_TURNS_MIN, SPIN_EXTRA_TURNS_MAX, randomUnit);
  const durationMs = randomInteger(SPIN_DURATION_MS_MIN, SPIN_DURATION_MS_MAX, randomUnit);

  return {
    result,
    targetAngle,
    finalRotation: finalRotationForTarget(currentRotation, targetAngle, extraTurns),
    extraTurns,
    durationMs,
  };
}

function readUnit(randomUnit: RandomUnitSource): number {
  const value = randomUnit();
  if (!Number.isFinite(value) || value < 0 || value >= 1) {
    throw new RangeError("Random source must return a value in the range [0, 1).");
  }
  return value;
}

function randomInteger(minimum: number, maximum: number, randomUnit: RandomUnitSource): number {
  return minimum + Math.floor(readUnit(randomUnit) * (maximum - minimum + 1));
}

function assertValidWheelGeometry(items: readonly WheelItem[]): void {
  let total = 0;
  for (const item of items) {
    if (!Number.isInteger(item.percentage) || item.percentage < 0) {
      throw new RangeError("Wheel percentages must be non-negative whole numbers.");
    }
    total += item.percentage;
  }
  if (total > 100) {
    throw new RangeError("Wheel items must occupy no more than 100%.");
  }
}
