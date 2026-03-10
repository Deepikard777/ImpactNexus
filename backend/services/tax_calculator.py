# backend/services/tax_calculator.py
from models.user import FinancialProfile
from services.deduction_engine import analyze_deductions, calculate_hra_exemption

# NEW REGIME SLABS (FY 2024-25)
NEW_REGIME_SLABS = [
    (300000,  0.00),
    (600000,  0.05),
    (900000,  0.10),
    (1200000, 0.15),
    (1500000, 0.20),
    (None,     0.30),
]

# OLD REGIME SLABS
OLD_REGIME_SLABS = [
    (250000, 0.00),
    (500000, 0.05),
    (1000000,0.20),
    (None,   0.30),
]

def compute_tax_slabs(income: float, slabs: list) -> tuple[float, list]:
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
                "range": f"₹{prev_limit//1000}K – ₹{upper//1000}K",
                "rate": f"{int(rate*100)}%",
                "tax": tax_in_slab
            })
        
        prev_limit = upper if limit else income
        if income <= (limit or income):
            break
    
    return total_tax, slab_details

def add_surcharge_cess(income: float, tax: float) -> tuple[float, float, float]:
    """Calculate surcharge and cess"""
    surcharge_rate = (
        0.37 if income > 50000000 else
        0.25 if income > 20000000 else
        0.15 if income > 10000000 else
        0.10 if income >  5000000 else 0
    )
    surcharge = tax * surcharge_rate
    cess = (tax + surcharge) * 0.04
    return tax + surcharge + cess, surcharge, cess

def calculate_old_regime(profile: FinancialProfile) -> dict:
    """Old regime with all deductions"""
    deductions_list = analyze_deductions(profile)
    total_deductions = sum(d["claimed_amount"] for d in deductions_list)
    total_deductions += 50000                         # Standard deduction
    total_deductions += min(profile.education_loan_interest, 999999)  # 80E
    
    taxable = max(0, profile.annual_income - total_deductions)
    
    # Rebate 87A for income ≤ 5L
    base_tax, slabs = compute_tax_slabs(taxable, OLD_REGIME_SLABS)
    if taxable <= 500000:
        base_tax = 0
    
    final_tax, surcharge, cess = add_surcharge_cess(profile.annual_income, base_tax)
    
    return {
        "gross_income": profile.annual_income,
        "total_deductions": total_deductions,
        "taxable_income": taxable,
        "tax_payable": round(final_tax),
        "effective_rate": round(final_tax / profile.annual_income * 100, 2),
        "surcharge": surcharge,
        "cess": cess,
        "slabs": slabs,
        "deductions": deductions_list
    }

def calculate_new_regime(profile: FinancialProfile) -> dict:
    """New regime — standard deduction 75K only"""
    standard_ded = 75000
    taxable = max(0, profile.annual_income - standard_ded)
    
    base_tax, slabs = compute_tax_slabs(taxable, NEW_REGIME_SLABS)
    if taxable <= 700000:                              # Rebate 87A new regime
        base_tax = 0
    
    final_tax, surcharge, cess = add_surcharge_cess(profile.annual_income, base_tax)
    
    return {
        "gross_income": profile.annual_income,
        "taxable_income": taxable,
        "tax_payable": round(final_tax),
        "effective_rate": round(final_tax / profile.annual_income * 100, 2),
        "surcharge": surcharge,
        "cess": cess,
        "slabs": slabs
    }

def run_simulation(profile: FinancialProfile) -> dict:
    """Run full simulation and recommend regime"""
    old = calculate_old_regime(profile)
    new = calculate_new_regime(profile)
    savings = abs(old["tax_payable"] - new["tax_payable"])
    recommended = "old" if old["tax_payable"] < new["tax_payable"] else "new"
    return {
        "old_regime": old,
        "new_regime": new,
        "recommended_regime": recommended,
        "savings": savings
    }