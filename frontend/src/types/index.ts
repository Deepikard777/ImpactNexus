export interface FinancialProfile {
  annual_income: number;
  employment_type: 'salaried' | 'self_employed' | 'business';
  hra_received: number;
  rent_paid: number;
  home_loan_interest: number;
  ppf_investment: number;
  elss_investment: number;
  life_insurance_premium: number;
  health_insurance_premium: number;
  nps_contribution: number;
  education_loan_interest: number;
  donations: number;
  city_type: 'metro' | 'non_metro';
  age: number;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  suggestions?: string[];
}

export interface Deduction {
  section: string;
  description: string;
  eligible_amount: number;
  claimed_amount: number;
  potential_savings: number;
  status: 'claimed' | 'unclaimed' | 'partial';
}