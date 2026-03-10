import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  const deductions = [
    { section: 'Section 80C', claimed_amount: 150000, max_limit: 150000, description: 'PPF, ELSS, EPF & LIC' },
    { section: 'Section 80D', claimed_amount: 25000, max_limit: 50000, description: 'Health Insurance Premium' },
    { section: 'Section 80CCD(1B)', claimed_amount: 50000, max_limit: 50000, description: 'National Pension Scheme' },
    { section: 'HRA Exemption', claimed_amount: 140000, max_limit: 240000, description: 'House Rent Allowance' },
    { section: 'Sec 24 Home Loan', claimed_amount: 120000, max_limit: 200000, description: 'Housing Interest Deduction' },
  ];

  return NextResponse.json({ deductions });
}
