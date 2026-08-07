import { MAX_WHEEL_ITEMS } from "../contracts/constants";
import type { ValidationResult, WheelItem, WheelState } from "../contracts/types";
import {
  validateItemName,
  validateNewItemPercentage,
  validatePercentageChange,
} from "./wheelMath";

/** Creates an immutable-friendly application state with insertion order intact. */
export function createWheelState(items: readonly WheelItem[] = []): WheelState {
  if (items.length > MAX_WHEEL_ITEMS) {
    throw new RangeError(`A wheel can contain at most ${MAX_WHEEL_ITEMS} items.`);
  }

  const acceptedItems: WheelItem[] = [];
  for (const item of items) {
    const validation = validateNewWheelItem(item, acceptedItems);
    if (!validation.valid) {
      throw new RangeError(validation.message);
    }
    acceptedItems.push(item);
  }

  return { items: acceptedItems, isSpinning: false, selectedResult: null };
}

/** Validates the fields that may be supplied for a newly created item. */
export function validateNewWheelItem(
  item: Pick<WheelItem, "id" | "name" | "percentage">,
  items: readonly WheelItem[],
): ValidationResult {
  if (item.id.trim().length === 0) {
    return { valid: false, message: "An item id is required." };
  }
  if (items.some((candidate) => candidate.id === item.id)) {
    return { valid: false, message: "Item ids must be unique." };
  }

  const nameResult = validateItemName(item.name);
  if (!nameResult.valid) {
    return nameResult;
  }

  return validateNewItemPercentage(item.percentage, items);
}

/** Adds an item without changing the position or percentages of existing items. */
export function addWheelItem(state: WheelState, item: WheelItem): WheelState {
  if (state.items.length >= MAX_WHEEL_ITEMS) {
    throw new RangeError(`A wheel can contain at most ${MAX_WHEEL_ITEMS} items.`);
  }

  const validation = validateNewWheelItem(item, state.items);
  if (!validation.valid) {
    throw new RangeError(validation.message);
  }

  return { ...state, items: [...state.items, item] };
}

/** Changes one item's percentage within its current PASS-backed capacity. */
export function setWheelItemPercentage(
  state: WheelState,
  itemId: string,
  percentage: number,
): WheelState {
  const validation = validatePercentageChange(itemId, percentage, state.items);
  if (!validation.valid) {
    throw new RangeError(validation.message);
  }

  return {
    ...state,
    items: state.items.map((item) =>
      item.id === itemId ? { ...item, percentage } : item,
    ),
  };
}

/** Removes an item; its former percentage automatically returns to derived PASS. */
export function deleteWheelItem(state: WheelState, itemId: string): WheelState {
  return {
    ...state,
    items: state.items.filter((item) => item.id !== itemId),
  };
}

/** Returns the one-based number shown in lists and wheel bands for an item. */
export function getDisplayNumber(
  itemId: string,
  items: readonly WheelItem[],
): number | undefined {
  const index = items.findIndex((item) => item.id === itemId);
  return index === -1 ? undefined : index + 1;
}
