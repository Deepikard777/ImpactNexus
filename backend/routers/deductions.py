# backend/routers/deductions.py
from fastapi import APIRouter

router = APIRouter()

# Sample deduction data for demo (matches the deduction_engine output structure)
SAMPLE_DEDUCTIONS = [
    {
        "section": "80C",
        "description": "PPF + ELSS + Life Insurance",
        "eligible_amount": 150000,
        "claimed_amount": 150000,
        "max_limit": 150000,
        "potential_savings": 0,
        "status": "claimed"
    },
    {
        "section": "80D",
        "description": "Health Insurance Premiums",
        "eligible_amount": 25000,
        "claimed_amount": 25000,
        "max_limit": 50000,
        "potential_savings": 7500,
        "status": "partial"
    },
    {
        "section": "80CCD(1B)",
        "description": "NPS Additional Contribution",
        "eligible_amount": 50000,
        "claimed_amount": 50000,
        "max_limit": 50000,
        "potential_savings": 0,
        "status": "claimed"
    },
    {
        "section": "24(b)",
        "description": "Home Loan Interest",
        "eligible_amount": 120000,
        "claimed_amount": 120000,
        "max_limit": 200000,
        "potential_savings": 0,
        "status": "claimed"
    },
    {
        "section": "HRA",
        "description": "House Rent Allowance Exemption",
        "eligible_amount": 180000,
        "claimed_amount": 180000,
        "max_limit": 999999,
        "potential_savings": 0,
        "status": "claimed"
    },
]


@router.get("/analyze/{user_id}")
def analyze_deductions(user_id: int):
    return {
        "user_id": user_id,
        "deductions": SAMPLE_DEDUCTIONS
    }
