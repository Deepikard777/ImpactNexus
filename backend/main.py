from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from database import engine
from models import Base
from routers import chat, documents, simulation, profile, deductions
import os

# Ensure database tables exist
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="ImpactNexus | TaxTwin AI API",
    description="AI-powered Indian Tax Advisor & Regime Optimization Engine",
    version="1.0.0"
)

# CORS configuration
allowed_origins = os.getenv("ALLOWED_ORIGINS", "*").split(",")

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Upload directory
os.makedirs("uploads", exist_ok=True)
app.mount("/uploads", StaticFiles(directory="uploads"), name="uploads")

# Include Routers
app.include_router(chat.router, prefix="/api/chat", tags=["Chat"])
app.include_router(profile.router, prefix="/api/profile", tags=["Profile"])
app.include_router(documents.router, prefix="/api/documents", tags=["Documents"])
app.include_router(simulation.router, prefix="/api/simulation", tags=["Simulation"])
app.include_router(deductions.router, prefix="/api/deductions", tags=["Deductions"])

@app.get("/")
@app.get("/api/health")
async def health_check():
    return {
        "status": "online",
        "service": "ImpactNexus TaxTwin AI",
        "version": "1.0.0",
        "fy_year": "2024-25"
    }