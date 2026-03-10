import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const annualIncome = Number(body.annual_income) || 1200000;
    const hraReceived = Number(body.hra_received) || 0;
    const rentPaid = Number(body.rent_paid) || 0;
    const ppf = Number(body.ppf_investment) || 0;
    const elss = Number(body.elss_investment) || 0;
    const lifeInsurance = Number(body.life_insurance_premium) || 0;
    const healthInsurance = Number(body.health_insurance_premium) || 0;
    const nps = Number(body.nps_contribution) || 0;
    const homeLoanInterest = Number(body.home_loan_interest) || 0;
    const donations = Number(body.donations) || 0;
    const cityType = body.city_type || 'metro';

    // 1. Calculate HRA Exemption
    // HRA Exemption = Min(Actual HRA, Rent Paid - 10% Basic, 50%/40% Basic)
    const basicSalary = annualIncome * 0.5;
    const rentOverTenPercent = Math.max(0, rentPaid - basicSalary * 0.1);
    const maxHraPercent = cityType === 'metro' ? basicSalary * 0.5 : basicSalary * 0.4;
    const hraExemption = Math.min(hraReceived, rentOverTenPercent, maxHraPercent);

    // 2. Section 80C Deductions (PPF + ELSS + Life Insurance, capped at 1.5L)
    const section80C = Math.min(150000, ppf + elss + lifeInsurance);

    // 3. Section 80D Deductions (capped at 25k)
    const section80D = Math.min(25000, healthInsurance);

    // 4. Section 80CCD(1B) NPS (capped at 50k)
    const section80CCD = Math.min(50000, nps);

    // 5. Section 24 Home Loan Interest (capped at 2L)
    const sec24HomeLoan = Math.min(200000, homeLoanInterest);

    // 6. Section 80G Donations
    const section80G = Math.min(annualIncome * 0.1, donations);

    // --- OLD TAX REGIME CALCULATION ---
    const oldStandardDeduction = 50000;
    const oldTotalDeductions =
      oldStandardDeduction + hraExemption + section80C + section80D + section80CCD + sec24HomeLoan + section80G;
    const oldTaxableIncome = Math.max(0, annualIncome - oldTotalDeductions);

    let oldTax = 0;
    if (oldTaxableIncome > 1000000) {
      oldTax += (oldTaxableIncome - 1000000) * 0.3 + 112500;
    } else if (oldTaxableIncome > 500000) {
      oldTax += (oldTaxableIncome - 500000) * 0.2 + 12500;
    } else if (oldTaxableIncome > 250000) {
      oldTax += (oldTaxableIncome - 250000) * 0.05;
    }
    // Section 87A rebate for taxable income <= 5L
    if (oldTaxableIncome <= 500000) {
      oldTax = Math.max(0, oldTax - 12500);
    }
    const oldFinalTax = Math.round(oldTax * 1.04); // 4% Cess

    // --- NEW TAX REGIME CALCULATION (FY 2024-25) ---
    const newStandardDeduction = 75000;
    const newTaxableIncome = Math.max(0, annualIncome - newStandardDeduction);

    let newTax = 0;
    if (newTaxableIncome > 1500000) {
      newTax += (newTaxableIncome - 1500000) * 0.3 + 150000;
    } else if (newTaxableIncome > 1200000) {
      newTax += (newTaxableIncome - 1200000) * 0.2 + 90000;
    } else if (newTaxableIncome > 900000) {
      newTax += (newTaxableIncome - 900000) * 0.15 + 45000;
    } else if (newTaxableIncome > 600000) {
      newTax += (newTaxableIncome - 600000) * 0.1 + 15000;
    } else if (newTaxableIncome > 300000) {
      newTax += (newTaxableIncome - 300000) * 0.05;
    }
    // Section 87A rebate for taxable income <= 7L
    if (newTaxableIncome <= 700000) {
      newTax = Math.max(0, newTax - 25000);
    }
    const newFinalTax = Math.round(newTax * 1.04); // 4% Cess

    // Comparison
    const recommendedRegime = oldFinalTax <= newFinalTax ? 'Old Regime' : 'New Regime';
    const savings = Math.abs(oldFinalTax - newFinalTax);

    return NextResponse.json({
      old_regime: {
        gross_income: annualIncome,
        standard_deduction: oldStandardDeduction,
        hra_exemption: Math.round(hraExemption),
        section_80c: section80C,
        section_80d: section80D,
        section_80ccd: section80CCD,
        home_loan_interest: sec24HomeLoan,
        donations: section80G,
        total_deductions: Math.round(oldTotalDeductions),
        taxable_income: Math.round(oldTaxableIncome),
        tax_payable: oldFinalTax,
      },
      new_regime: {
        gross_income: annualIncome,
        standard_deduction: newStandardDeduction,
        total_deductions: newStandardDeduction,
        taxable_income: Math.round(newTaxableIncome),
        tax_payable: newFinalTax,
      },
      recommended_regime: recommendedRegime,
      savings: savings,
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Tax simulation failed' }, { status: 500 });
  }
}
