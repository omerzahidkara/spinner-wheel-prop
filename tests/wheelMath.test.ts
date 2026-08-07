import type { WheelItem } from "../src/contracts/types";
import {
  calculateAssignedTotal,
  calculateExistingItemMax,
  calculateNewItemMax,
  calculatePassPercentage,
  validateNewItemPercentage,
  validatePercentageChange,
} from "../src/domain/wheelMath";

const item = (id: string, percentage: number): WheelItem => ({
  id,
  name: id,
  percentage,
  createdAt: 0,
});
const expect = (condition: boolean, message: string): void => {
  if (!condition) throw new Error(message);
};

const empty: WheelItem[] = [];
expect(calculatePassPercentage(empty) === 100, "Empty wheel should be all PASS.");
expect(calculateAssignedTotal([item("a", 40), item("b", 60)]) === 100, "Total should be direct.");
expect(calculatePassPercentage([item("a", 40), item("b", 60)]) === 0, "Fully assigned wheel has no PASS.");

const mixed = [item("a", 25), item("b", 25), item("c", 25)];
expect(calculatePassPercentage(mixed) === 25, "Mixed wheel has exact PASS remainder.");
expect(calculateExistingItemMax("a", mixed) === 50, "Existing item may use its own percentage plus PASS.");
expect(calculateNewItemMax(mixed) === 25, "New item may use only PASS.");
expect(validatePercentageChange("a", 50, mixed).valid, "Existing maximum is inclusive.");
expect(!validatePercentageChange("a", 51, mixed).valid, "Existing values above maximum reject.");
expect(!validatePercentageChange("a", 12.5, mixed).valid, "Percentages must be integers.");
expect(validateNewItemPercentage(25, mixed).valid, "New maximum is inclusive.");
expect(!validateNewItemPercentage(26, mixed).valid, "New value above PASS rejects.");
