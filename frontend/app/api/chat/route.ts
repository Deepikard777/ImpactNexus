import { NextResponse } from 'next/server';
import { GoogleGenAI } from '@google/genai';

const SYSTEM_INSTRUCTION = `
You are TaxTwin AI, an enterprise-grade Indian Income Tax Advisor for FY 2024-25.
Provide clear, precise, professional financial advice with ₹ figures.
Keep answers well-structured and concise.
End your response with a JSON array line:
SUGGESTIONS:["Follow-up question 1", "Follow-up question 2"]
`;

export async function POST(request: Request) {
  try {
    const { message } = await request.json();
    const apiKey = process.env.GEMINI_API_KEY;

    if (apiKey && apiKey !== 'YOUR_GEMINI_API_KEY_HERE') {
      try {
        const ai = new GoogleGenAI({ apiKey });
        const result = await ai.models.generateContent({
          model: 'gemini-2.5-flash',
          contents: [
            { role: 'user', parts: [{ text: `${SYSTEM_INSTRUCTION}\n\nUser Question: ${message}` }] }
          ],
        });

        const text = result.text || 'I have analyzed your query according to FY 2024-25 Indian tax laws.';
        let answer = text;
        let suggestions: string[] = [];

        if (text.includes('SUGGESTIONS:')) {
          const parts = text.split('SUGGESTIONS:');
          answer = parts[0].trim();
          try {
            suggestions = JSON.parse(parts[1].trim());
          } catch {
            suggestions = ["What is Section 80C limit?", "Compare Old vs New Regime"];
          }
        }

        return NextResponse.json({ answer, suggestions });
      } catch (geminiErr: any) {
        console.error("Gemini API Error:", geminiErr);
      }
    }

    // Fallback Tax Intelligence Engine when GEMINI_API_KEY is not supplied
    const queryLower = (message || '').toLowerCase();
    let answer = "";
    let suggestions: string[] = [];

    if (queryLower.includes('80c')) {
      answer = `Under Section 80C for FY 2024-25, you can claim tax deductions up to ₹1,50,000.\n\nTop Qualifying Investments:\n1. Public Provident Fund (PPF): Safe 7.1% interest, EEE tax status.\n2. ELSS Mutual Funds: Lowest lock-in (3 years) with equity growth.\n3. Employees' Provident Fund (EPF) & Life Insurance (LIC).\n4. Principal Repayment on Housing Loans.`;
      suggestions = ["Which is better: PPF or ELSS?", "What is Section 80D health insurance limit?"];
    } else if (queryLower.includes('hra')) {
      answer = `HRA Exemption Formula (FY 2024-25):\nExemption is the LEAST of:\n• Actual HRA Received from employer\n• Actual Rent Paid minus 10% of Basic Salary\n• 50% of Basic Salary (Metro) or 40% (Non-Metro)`;
      suggestions = ["Calculate HRA for ₹30,000 monthly rent", "Can I claim both HRA and Home Loan?"];
    } else if (queryLower.includes('regime') || queryLower.includes('new') || queryLower.includes('old')) {
      answer = `Tax Regime Comparison (FY 2024-25):\n\n• **New Tax Regime** (Default):\n  - Slabs: 0-3L (0%), 3-6L (5%), 6-9L (10%), 9-12L (15%), 12-15L (20%), >15L (30%)\n  - Standard Deduction: ₹75,000\n  - Tax Rebate under 87A: Income up to ₹7 Lakhs is 100% Tax-Free.\n\n• **Old Tax Regime**:\n  - Higher slab rates, but full 80C (₹1.5L), 80D (₹25k), HRA, and Home Loan Interest claims.`;
      suggestions = ["Which regime is better for ₹12 Lakh salary?", "How to claim NPS under Section 80CCD(1B)?"];
    } else {
      answer = `According to Indian Income Tax Act (FY 2024-25):\n\nYou can reduce net taxable income by combining Section 80C (₹1.5L), Section 80D (₹25k-₹50k), and NPS Section 80CCD(1B) (extra ₹50,000).\n\nStandard Deduction of ₹75,000 is automatically applied in the New Tax Regime.`;
      suggestions = ["What are the NPS tax benefits?", "How to upload Form-16?"];
    }

    return NextResponse.json({ answer, suggestions });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Failed to process AI request' },
      { status: 500 }
    );
  }
}
