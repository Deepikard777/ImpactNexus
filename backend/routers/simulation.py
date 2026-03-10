# backend/routers/simulation.py
from fastapi import APIRouter

router = APIRouter()


# ── Tax slab definitions ──────────────────────────
NEW_REGIME_SLABS = [
    (300000,  0.00),
    (600000,  0.05),
    (900000,  0.10),
    (1200000, 0.15),
    (1500000, 0.20),
    (None,    0.30),
]

OLD_REGIME_SLABS = [
    (250000, 0.00),
    (500000, 0.05),
    (1000000, 0.20),
    (None,    0.30),
]


def compute_tax_slabs(income: float, slabs: list):
    """Compute total tax and slab breakdown"""
    total_tax = 0.0
    prev_limit = 0
    slab_details = []

    for limit, rate in slabs:
        upper = limit if limit else income
        taxable_in_slab = max(0, min(income, upper) - prev_limit)
        tax_in_slab = taxable_in_slab * rate
        total_tax += tax_in_slab

        if taxable_in_slab > 0:
            slab_details.append({
                "range": f"₹{prev_limit // 1000}K – ₹{upper // 1000}K",
                "rate": f"{int(rate * 100)}%",
                "tax": tax_in_slab
            })

        prev_limit = upper if limit else income
        if income <= (limit or income):
            break

    return total_tax, slab_details


@router.post("/run")
def run_simulation(data: dict):
    income = data.get("annual_income", 0)

    # ── Collect deductions (Old Regime) ──
    sec80c = min(
        data.get("ppf_investment", 0) +
        data.get("elss_investment", 0) +
        data.get("life_insurance_premium", 0),
        150000
    )
    sec80d = min(data.get("health_insurance_premium", 0), 50000)
    nps = min(data.get("nps_contribution", 0), 50000)
    home_loan = min(data.get("home_loan_interest", 0), 200000)
    education = data.get("education_loan_interest", 0)
    standard_old = 50000

    # HRA exemption (simplified)
    hra_received = data.get("hra_received", 0)
    rent_paid = data.get("rent_paid", 0)
    basic = income * 0.4
    city = data.get("city_type", "metro")
    metro_pct = 0.5 if city == "metro" else 0.4
    hra_exempt = 0
    if hra_received and rent_paid:
        hra_exempt = max(0, min(hra_received, rent_paid - 0.1 * basic, metro_pct * basic))

    total_deductions = sec80c + sec80d + nps + home_loan + education + standard_old + hra_exempt

    # ── Old Regime ──
    old_taxable = max(0, income - total_deductions)
    old_base_tax, old_slabs = compute_tax_slabs(old_taxable, OLD_REGIME_SLABS)
    if old_taxable <= 500000:
        old_base_tax = 0
    old_cess = old_base_tax * 0.04
    old_final = old_base_tax + old_cess

    # ── New Regime ──
    new_standard = 75000
    new_taxable = max(0, income - new_standard)
    new_base_tax, new_slabs = compute_tax_slabs(new_taxable, NEW_REGIME_SLABS)
    if new_taxable <= 700000:
        new_base_tax = 0
    new_cess = new_base_tax * 0.04
    new_final = new_base_tax + new_cess

    # ── Determine best ──
    recommended = "old" if old_final < new_final else "new"
    savings = abs(old_final - new_final)

    return {
        "old_regime": {
            "gross_income": income,
            "total_deductions": total_deductions,
            "taxable_income": old_taxable,
            "tax_payable": round(old_final),
            "effective_rate": round(old_final / income * 100, 2) if income else 0,
            "cess": old_cess,
            "slabs": old_slabs,
        },
        "new_regime": {
            "gross_income": income,
            "taxable_income": new_taxable,
            "tax_payable": round(new_final),
            "effective_rate": round(new_final / income * 100, 2) if income else 0,
            "cess": new_cess,
            "slabs": new_slabs,
        },
        "recommended_regime": recommended,
        "savings": round(savings),
    }