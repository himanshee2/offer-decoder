/**
 * In-hand salary calculator for Indian fresher offers.
 *
 * Deliberately NOT done via AI: tax and PF math must be exact and reproducible,
 * not "approximately right most of the time." AI is used elsewhere (extraction,
 * red-flag reasoning) where judgment matters more than exactness.
 *
 * Assumptions (stated explicitly so they can be defended/adjusted in review):
 * - New tax regime (default regime from FY 2023-24 onwards) slabs, FY 2025-26.
 * - Standard deduction of ₹75,000 for salaried individuals under the new regime.
 * - Employee PF contribution: 12% of Basic (we assume Basic = 40% of fixed CTC
 *   when not separately provided — a common industry convention).
 * - Employer PF match is already part of CTC and does not reduce in-hand pay.
 * - Professional tax: flat ₹200/month (Maharashtra/Karnataka-style slab) — the
 *   UI clearly labels this as an approximation since it's state-specific.
 * - Variable/bonus pay is shown separately and NOT included in guaranteed
 *   monthly in-hand, since it's typically contingent on performance.
 */

export interface SalaryBreakdown {
  fixedAnnual: number;
  variableAnnual: number;
  basicAnnual: number;
  employeePfAnnual: number;
  professionalTaxAnnual: number;
  taxableIncomeAnnual: number;
  incomeTaxAnnual: number;
  cessAnnual: number;
  totalDeductionsAnnual: number;
  inHandAnnual: number;
  inHandMonthly: number;
}

const STANDARD_DEDUCTION = 75000;
const PROFESSIONAL_TAX_MONTHLY = 200;

// New regime slabs, FY 2025-26 (as of the assignment's Jan 2026 context).
// Each slab: income above `from` up to `to` is taxed at `rate`.
const SLABS = [
  { from: 0, to: 400000, rate: 0 },
  { from: 400000, to: 800000, rate: 0.05 },
  { from: 800000, to: 1200000, rate: 0.1 },
  { from: 1200000, to: 1600000, rate: 0.15 },
  { from: 1600000, to: 2000000, rate: 0.2 },
  { from: 2000000, to: 2400000, rate: 0.25 },
  { from: 2400000, to: Infinity, rate: 0.3 },
];

function computeSlabTax(taxableIncome: number): number {
  let tax = 0;
  for (const slab of SLABS) {
    if (taxableIncome > slab.from) {
      const amountInSlab = Math.min(taxableIncome, slab.to) - slab.from;
      tax += amountInSlab * slab.rate;
    }
  }
  // Section 87A rebate: income up to ₹12,00,000 (new regime) pays zero net tax.
  if (taxableIncome <= 1200000) {
    return 0;
  }
  return tax;
}

export function calculateInHand(fixedAnnual: number, variableAnnual = 0): SalaryBreakdown {
  const basicAnnual = fixedAnnual * 0.4;
  const employeePfAnnual = basicAnnual * 0.12;
  const professionalTaxAnnual = PROFESSIONAL_TAX_MONTHLY * 12;

  const taxableIncomeAnnual = Math.max(0, fixedAnnual - STANDARD_DEDUCTION);
  const incomeTaxAnnual = computeSlabTax(taxableIncomeAnnual);
  const cessAnnual = incomeTaxAnnual * 0.04; // 4% Health & Education Cess

  const totalDeductionsAnnual =
    employeePfAnnual + professionalTaxAnnual + incomeTaxAnnual + cessAnnual;

  const inHandAnnual = fixedAnnual - totalDeductionsAnnual;

  return {
    fixedAnnual,
    variableAnnual,
    basicAnnual,
    employeePfAnnual,
    professionalTaxAnnual,
    taxableIncomeAnnual,
    incomeTaxAnnual,
    cessAnnual,
    totalDeductionsAnnual,
    inHandAnnual,
    inHandMonthly: inHandAnnual / 12,
  };
}
