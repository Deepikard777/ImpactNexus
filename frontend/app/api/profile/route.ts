import { NextResponse } from 'next/server';

let currentProfile = {
  user_id: 1,
  annual_income: 1200000,
  employment_type: 'salaried',
  city_type: 'metro',
  age: 32,
  hra_received: 240000,
  rent_paid: 300000,
  ppf_investment: 80000,
  elss_investment: 50000,
  life_insurance_premium: 20000,
  health_insurance_premium: 25000,
  nps_contribution: 50000,
  home_loan_interest: 120000,
  education_loan_interest: 0,
  donations: 10000,
};

export async function GET() {
  return NextResponse.json(currentProfile);
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    currentProfile = { ...currentProfile, ...body };
    return NextResponse.json({ status: 'success', profile: currentProfile });
  } catch (err: any) {
    return NextResponse.json({ error: 'Failed to update profile' }, { status: 400 });
  }
}
