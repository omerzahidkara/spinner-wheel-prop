import {
  MAX_WHEEL_PERCENTAGE,
} from "../contracts/constants";
import type { ValidationResult, WheelItem } from "../contracts/types";

/** Returns the direct, unnormalised percentage total assigned to user items. */
export function calculateAssignedTotal(items: readonly WheelItem[]): number {
  return items.reduce((total, item) => total + item.percentage, 0);
}

/** PASS is derived from the unassigned capacity and is never stored on an item. */
export function calculatePassPercentage(items: readonly WheelItem[]): number {
  return MAX_WHEEL_PERCENTAGE - calculateAssignedTotal(items);
}

/** The capacity available while changing an existing item's own percentage. */
export function calculateExistingItemMax(
  itemId: string,
  items: readonly WheelItem[],
): number {
  const item = items.find((candidate) => candidate.id === itemId);
  if (!item) {
    return 0;
  }

  return item.percentage + calculatePassPercentage(items);
}

/** The capacity available to a newly created item. */
export function calculateNewItemMax(items: readonly WheelItem[]): number {
  return calculatePassPercentage(items);
}

/** Validates a trimmed entry name without changing the value stored by the caller. */
export function validateItemName(name: string): ValidationResult {
  if (name.trim().length === 0) {
    return { valid: false, message: "An entry name is required." };
  }

  return { valid: true };
}

/**
 * Validates a direct percentage edit. Values are integer points on the fixed
 * 0–100 scale; no percentage redistribution or normalisation occurs.
 */
export function validatePercentageChange(
  itemId: string,
  nextValue: number,
  items: readonly WheelItem[],
): ValidationResult {
  const item = items.find((candidate) => candidate.id === itemId);
  if (!item) {
    return { valid: false, message: "The item no longer exists." };
  }

  const maxAllowed = calculateExistingItemMax(itemId, items);
  if (!Number.isInteger(nextValue)) {
    return {
      valid: false,
      message: "Percentage must be a whole number.",
      maxAllowed,
    };
  }

  if (nextValue < 0 || nextValue > maxAllowed) {
    return {
      valid: false,
      message: `Percentage must be between 0 and ${maxAllowed}.`,
      maxAllowed,
    };
  }

  return { valid: true, maxAllowed };
}

/** Validates a percentage assigned to a brand-new item. */
export function validateNewItemPercentage(
  nextValue: number,
  items: readonly WheelItem[],
): ValidationResult {
  const maxAllowed = calculateNewItemMax(items);
  if (!Number.isInteger(nextValue)) {
    return {
      valid: false,
      message: "Percentage must be a whole number.",
      maxAllowed,
    };
  }

  if (nextValue < 0 || nextValue > maxAllowed) {
    return {
      valid: false,
      message: `Percentage must be between 0 and ${maxAllowed}.`,
      maxAllowed,
    };
  }

  return { valid: true, maxAllowed };
}
