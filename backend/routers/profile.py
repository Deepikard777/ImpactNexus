from fastapi import APIRouter
from pydantic import BaseModel

router = APIRouter()

# In-memory storage
profiles = {}

class UserProfile(BaseModel):
    user_id: int
    annual_income: float
    employment_type: str
    ppf_investment: float = 0
    elss_investment: float = 0
    health_insurance_premium: float = 0
    city_type: str
    age: int

@router.post("/")
def save_profile(profile: UserProfile):
    profiles[profile.user_id] = profile
    return {"status": "saved", "profile": profile}

@router.get("/{user_id}")
def get_profile(user_id: int):
    return profiles.get(user_id, {"error": "Profile not found"})