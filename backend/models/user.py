# backend/models/user.py
from sqlalchemy import Column, Integer, String, Float, DateTime, JSON, ForeignKey, Boolean
from sqlalchemy.orm import relationship
from database import Base
from datetime import datetime

class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True)
    hashed_password = Column(String)
    full_name = Column(String)
    created_at = Column(DateTime, default=datetime.utcnow)
    profile = relationship("FinancialProfile", back_populates="user", uselist=False)
    documents = relationship("Document", back_populates="user")

class FinancialProfile(Base):
    __tablename__ = "financial_profiles"
    id = Column(Integer, primary_key=True)
    user_id = Column(Integer, ForeignKey("users.id"), unique=True)
    annual_income = Column(Float, default=0.0)
    employment_type = Column(String, default="salaried")   # salaried / self_employed / business
    hra_received = Column(Float, default=0.0)
    rent_paid = Column(Float, default=0.0)
    home_loan_interest = Column(Float, default=0.0)
    ppf_investment = Column(Float, default=0.0)
    elss_investment = Column(Float, default=0.0)
    life_insurance_premium = Column(Float, default=0.0)
    health_insurance_premium = Column(Float, default=0.0)
    nps_contribution = Column(Float, default=0.0)
    education_loan_interest = Column(Float, default=0.0)
    donations = Column(Float, default=0.0)
    other_deductions = Column(JSON, default=dict)
    city_type = Column(String, default="metro")           # metro / non_metro
    age = Column(Integer, default=30)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    user = relationship("User", back_populates="profile")

class Document(Base):
    __tablename__ = "documents"
    id = Column(Integer, primary_key=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    filename = Column(String)
    doc_type = Column(String)                              # form16 / receipt / invoice
    ocr_text = Column(String)
    extracted_data = Column(JSON)
    uploaded_at = Column(DateTime, default=datetime.utcnow)
    user = relationship("User", back_populates="documents")