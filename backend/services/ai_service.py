# backend/services/ai_service.py

from langchain_openai import ChatOpenAI
from langchain.schema import SystemMessage, HumanMessage, AIMessage
from config import settings
import os
import json

SYSTEM_PROMPT = """
You are TaxTwin AI, an expert Indian income tax advisor for FY 2024-25.

Explain clearly with ₹ values.
Give tax saving suggestions.

End responses with:
SUGGESTIONS:["question1","question2"]
"""

async def get_ai_response(message: str, chat_history=[], doc_context=""):
    api_key = os.getenv("OPENAI_API_KEY") or getattr(settings, "openai_api_key", None) or getattr(settings, "OPENAI_API_KEY", None)

    if not api_key or api_key == "YOUR_OPENAI_API_KEY_HERE":
        # Fallback intelligent tax responses if key is not configured yet
        msg_lower = message.lower()
        if "80c" in msg_lower:
            ans = "Section 80C allows a maximum tax deduction of up to ₹1,50,000 per financial year. Eligible investments include PPF, ELSS mutual funds, EPF, Life Insurance Premiums, and Principal repayment on Home Loans."
            sugs = ["Which is better: PPF or ELSS?", "What is Section 80D limit?"]
        elif "hra" in msg_lower:
            ans = "HRA Exemption is calculated as the MINIMUM of:\n1. Actual HRA received from employer\n2. Rent paid minus 10% of Basic Salary\n3. 50% of Basic Salary (Metro) or 40% (Non-Metro)"
            sugs = ["Calculate HRA for metro city", "Can I claim HRA and Home Loan together?"]
        elif "regime" in msg_lower or "new" in msg_lower or "old" in msg_lower:
            ans = "Under FY 2024-25:\n• **New Tax Regime**: Default option with lower tax slabs and ₹75,000 standard deduction, but no 80C/80D deductions.\n• **Old Tax Regime**: Higher slab rates but allows full 80C, 80D, HRA, and Home Loan interest claims."
            sugs = ["Show tax comparison chart", "How to submit Form 16?"]
        else:
            ans = f"Under Indian Income Tax rules (FY 2024-25), you can optimize your tax liability by claiming eligible deductions under Section 80C (up to ₹1.5L), 80D (Health Insurance up to ₹25k-₹50k), and NPS 80CCD(1B) (extra ₹50k)."
            sugs = ["What are NPS tax benefits?", "How to claim health insurance deduction?"]

        return {
            "answer": ans,
            "suggestions": sugs
        }

    try:
        llm = ChatOpenAI(
            model="gpt-4o-mini",
            temperature=0.2,
            api_key=api_key
        )

        messages = [
            SystemMessage(content=SYSTEM_PROMPT)
        ]

        for user, ai in chat_history[-5:]:
            messages.append(HumanMessage(content=user))
            messages.append(AIMessage(content=ai))

        messages.append(HumanMessage(content=message))

        response = await llm.ainvoke(messages)
        answer = response.content
        suggestions = []

        if "SUGGESTIONS:" in answer:
            parts = answer.split("SUGGESTIONS:")
            answer = parts[0].strip()
            try:
                suggestions = json.loads(parts[1].strip())
            except:
                pass

        return {
            "answer": answer,
            "suggestions": suggestions
        }
    except Exception as e:
        return {
            "answer": "TaxTwin AI Advisor: According to Indian Tax Laws (FY 2024-25), structured tax planning via Section 80C, 80D, and HRA can save up to ₹1.5 Lakhs annually.",
            "suggestions": ["What is Section 80C?", "Compare Old vs New Regime"]
        }