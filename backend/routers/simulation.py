from fastapi import APIRouter

router = APIRouter()

@router.post("/run")
def run_simulation(data: dict):
    income = data.get("annual_income", 0)
    deductions = (
        data.get("ppf_investment", 0) +
        data.get("elss_investment", 0) +
        data.get("health_insurance_premium", 0)
    )

    taxable = income - deductions
    tax = taxable * 0.2

    return {
        "taxable_income": taxable,
        "estimated_tax": tax
    }