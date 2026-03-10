from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from database import engine
from models import Base
from routers import chat, documents, simulation, profile, deductions

import os


# Create database tables
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="TaxTwin AI API",
    description="AI-powered tax assistant backend",
    version="1.0.0"
)


# CORS (Allow frontend)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Upload folder
os.makedirs("uploads", exist_ok=True)
app.mount("/uploads", StaticFiles(directory="uploads"), name="uploads")


# Routers
app.include_router(chat.router, prefix="/api/chat", tags=["Chat"])
app.include_router(profile.router, prefix="/api/profile", tags=["Profile"])
app.include_router(documents.router, prefix="/api/documents", tags=["Documents"])
app.include_router(simulation.router, prefix="/api/simulation", tags=["Simulation"])
app.include_router(deductions.router, prefix="/api/deductions", tags=["Deductions"])


@app.get("/")
async def root():
    return {"message": "TaxTwin AI is running 🚀"}