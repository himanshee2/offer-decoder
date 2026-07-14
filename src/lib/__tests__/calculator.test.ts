import { describe, it, expect } from "vitest";
import { calculateInHand } from "../calculator";

describe("calculateInHand", () => {
  it("computes a lower CTC with zero income tax (under the 87A rebate threshold)", () => {
    const result = calculateInHand(600000, 0);

    expect(result.fixedAnnual).toBe(600000);
    expect(result.basicAnnual).toBe(240000);
    expect(result.employeePfAnnual).toBeCloseTo(28800);
    expect(result.incomeTaxAnnual).toBe(0);
    expect(result.inHandAnnual).toBeGreaterThan(0);
    expect(result.inHandMonthly).toBeCloseTo(result.inHandAnnual / 12);
  });

  it("applies income tax once taxable income exceeds the rebate threshold", () => {
    const result = calculateInHand(1800000, 0);

    expect(result.taxableIncomeAnnual).toBe(1725000);
    expect(result.incomeTaxAnnual).toBeGreaterThan(0);
    expect(result.cessAnnual).toBeCloseTo(result.incomeTaxAnnual * 0.04);
  });

  it("keeps variable pay separate from the guaranteed in-hand figure", () => {
    const withoutVariable = calculateInHand(600000, 0);
    const withVariable = calculateInHand(600000, 100000);

    expect(withVariable.inHandAnnual).toBeCloseTo(withoutVariable.inHandAnnual);
    expect(withVariable.variableAnnual).toBe(100000);
  });

  it("never produces a negative in-hand figure for realistic fresher CTCs", () => {
    for (const ctc of [300000, 450000, 600000, 850000, 1200000]) {
      const result = calculateInHand(ctc, 0);
      expect(result.inHandAnnual).toBeGreaterThan(0);
      expect(result.inHandMonthly).toBeGreaterThan(0);
    }
  });
});