import { MAX_WHEEL_ITEMS } from "../src/contracts/constants";
import type { WheelItem } from "../src/contracts/types";
import {
  addWheelItem,
  createWheelState,
  deleteWheelItem,
  getDisplayNumber,
  setWheelItemPercentage,
} from "../src/domain/wheelState";
import { calculatePassPercentage } from "../src/domain/wheelMath";

const item = (id: string, percentage: number): WheelItem => ({ id, name: id, percentage, createdAt: 0 });
const expect = (condition: boolean, message: string): void => {
  if (!condition) throw new Error(message);
};
const expectThrows = (operation: () => unknown, message: string): void => {
  try { operation(); } catch { return; }
  throw new Error(message);
};

let state = createWheelState([item("first", 30), item("second", 20)]);
expect(getDisplayNumber("first", state.items) === 1, "First insertion is display number one.");
expect(getDisplayNumber("second", state.items) === 2, "Second insertion is display number two.");
state = setWheelItemPercentage(state, "first", 80);
expect(state.items[0].percentage === 80, "Existing item can consume PASS.");
state = deleteWheelItem(state, "first");
expect(calculatePassPercentage(state.items) === 80, "Deletion returns percentage to PASS.");
expect(getDisplayNumber("second", state.items) === 1, "Deletion renumbers remaining entries.");

const thirty = Array.from({ length: MAX_WHEEL_ITEMS }, (_, index) => item(String(index), 0));
expectThrows(() => addWheelItem(createWheelState(thirty), item("31", 0)), "The 31st item must reject.");
expectThrows(() => addWheelItem(createWheelState(), { ...item("name", 0), name: "   " }), "Blank trimmed names must reject.");
