// Game constants
export const GROWTH_FACTOR = 1.02;  // g = 1.02 (2% per step)
export const HUNTER_PROBABILITY = 0.03;  // p = 0.03 (3% per step)

// Generate hunter arrival step using geometric distribution
export function generateHunterStep(): number {
  let step = 1;
  while (Math.random() > HUNTER_PROBABILITY) {
    step++;
  }
  return step;
}

// Calculate multiplier at a given step
export function getMultiplier(step: number): number {
  return Math.pow(GROWTH_FACTOR, step);
}

// Calculate expected payout (for display/testing purposes)
export function getExpectedPayout(step: number): number {
  return Math.pow(GROWTH_FACTOR * (1 - HUNTER_PROBABILITY), step);
}

// Calculate house edge at a given step
export function getHouseEdge(step: number): number {
  return 1 - getExpectedPayout(step);
}
