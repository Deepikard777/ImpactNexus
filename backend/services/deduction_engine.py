# backend/services/deduction_engine.py
from models.user import FinancialProfile
from typing import List, Dict

DEDUCTION_LIMITS = {
    "80C":     {"max": 150000, "desc": "PPF + ELSS + LIC + others"},
    "80D":     {"max": 75000,  "desc": "Health insurance premiums"},
    "80E":     {"max": 999999, "desc": "Education loan interest (no limit)"},
    "80G":     {"max": 999999, "desc": "Donations to approved funds"},
    "80CCD1B": {"max": 50000,  "desc": "NPS additional contribution"},
    "24b":     {"max": 200000, "desc": "Home loan interest"},
    "HRA":     {"max": 999999, "desc": "House Rent Allowance exemption"},
}

def calculate_hra_exemption(profile: FinancialProfile) -> float:
    """HRA = min(HRA received, rent-10%*basic, 50%/40%*basic)"""
    basic_salary = profile.annual_income * 0.4  # assume 40% of CTC
    hra = profile.hra_received
    rent_paid = profile.rent_paid
    
    if not hra or not rent_paid:
        return 0
    
    metro_pct = 0.5 if profile.city_type == "metro" else 0.4
    exempt = min(
        hra,
        rent_paid - (0.1 * basic_salary),
        metro_pct * basic_salary
    )
    return max(0, exempt)

def analyze_deductions(profile: FinancialProfile) -> List[Dict]:
    """Return detailed deduction analysis for the profile"""
    deductions = []
    
    # Section 80C
    sec80c_total = (
        profile.ppf_investment +
        profile.elss_investment +
        profile.life_insurance_premium
    )
    sec80c_claimed = min(sec80c_total, 150000)
    deductions.append({
        "section": "80C",
        "description": "PPF + ELSS + Life Insurance",
        "eligible_amount": sec80c_total,
        "claimed_amount": sec80c_claimed,
        "max_limit": 150000,
        "potential_savings": (150000 - sec80c_claimed) * 0.3,
        "status": "claimed" if sec80c_claimed >= 150000 else ("partial" if sec80c_claimed > 0 else "unclaimed")
    })
    
    # Section 80D
    health_ded = profile.health_insurance_premium
    max_80d = 75000 if profile.age >= 60 else 50000
    deductions.append({
        "section": "80D",
        "description": "Health Insurance Premiums",
        "eligible_amount": health_ded,
        "claimed_amount": min(health_ded, max_80d),
        "max_limit": max_80d,
        "potential_savings": (max(0, max_80d - health_ded)) * 0.3,
        "status": "claimed" if health_ded >= max_80d else ("partial" if health_ded > 0 else "unclaimed")
    })
    
    # Section 80CCD(1B) — NPS
    nps_extra = min(profile.nps_contribution, 50000)
    deductions.append({
        "section": "80CCD(1B)",
        "description": "NPS Additional Contribution",
        "eligible_amount": profile.nps_contribution,
        "claimed_amount": nps_extra,
        "max_limit": 50000,
        "potential_savings": (50000 - nps_extra) * 0.3,
        "status": "claimed" if nps_extra >= 50000 else ("partial" if nps_extra > 0 else "unclaimed")
    })
    
    # Section 24(b) — Home Loan
    hl_interest = min(profile.home_loan_interest, 200000)
    deductions.append({
        "section": "24(b)",
        "description": "Home Loan Interest",
        "eligible_amount": profile.home_loan_interest,
        "claimed_amount": hl_interest,
        "max_limit": 200000,
        "potential_savings": 0,
        "status": "claimed" if hl_interest > 0 else "unclaimed"
    })
    
    # HRA
    hra_exempt = calculate_hra_exemption(profile)
    deductions.append({
        "section": "HRA",
        "description": "House Rent Allowance Exemption",
        "eligible_amount": hra_exempt,
        "claimed_amount": hra_exempt,
        "max_limit": 999999,
        "potential_savings": 0,
        "status": "claimed" if hra_exempt > 0 else "unclaimed"
    })
    
    return deductions