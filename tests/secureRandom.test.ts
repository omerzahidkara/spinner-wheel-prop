import { secureRandomUnit } from "../src/random/secureRandom";

const expect = (condition: boolean, message: string): void => {
  if (!condition) throw new Error(message);
};

for (let index = 0; index < 20; index += 1) {
  const value = secureRandomUnit();
  expect(value >= 0 && value < 1, "Secure random values must be in [0, 1).");
}
