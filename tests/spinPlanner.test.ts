import type { WheelItem } from "../src/contracts/types";
import { createSpinPlan, resultAtUnitCoordinate } from "../src/random/spinPlanner";

const item = (id: string, percentage: number): WheelItem => ({ id, name: id, percentage, createdAt: 0 });
const expect = (condition: boolean, message: string): void => {
  if (!condition) throw new Error(message);
};

const items = [item("zero", 0), item("a", 30), item("b", 15)];
expect(resultAtUnitCoordinate(items, 0).type === "item", "Coordinate zero belongs to first non-zero sector.");
expect(resultAtUnitCoordinate(items, 0.299999).type === "item", "Sector upper interior is included.");
const atBoundary = resultAtUnitCoordinate(items, 0.3);
expect(atBoundary.type === "item" && atBoundary.itemId === "b", "Boundaries belong to the next half-open sector.");
expect(resultAtUnitCoordinate(items, 0.45).type === "pass", "Remainder selects PASS.");

const values = [0.3, 0, 0];
const plan = createSpinPlan(items, 0, () => values.shift() ?? 0);
expect(plan.result.type === "item" && plan.result.itemId === "b", "Plan selects result before animation.");
expect(plan.extraTurns === 5, "Injected random source deterministically selects turns.");
expect(plan.durationMs === 4500, "Injected random source deterministically selects duration.");
