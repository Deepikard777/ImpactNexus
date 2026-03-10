# backend/models.py — All models in one file
from sqlalchemy import (Column, Integer, String, Float, Boolean,
                          DateTime, Text, JSON, ForeignKey)
from sqlalchemy.orm import relationship
from database import Base
from datetime import datetime

class User(Base):
    __tablename__ = "users"
    id              = Column(Integer, primary_key=True, index=True)
    email           = Column(String, unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=False)
    full_name       = Column(String, default="")
    phone           = Column(String, default="")
    pan_number      = Column(String, default="")
    address         = Column(Text, default="")
    avatar_url      = Column(String, default="")
    created_at      = Column(DateTime, default=datetime.utcnow)

    profile       = relationship("FinancialProfile", back_populates="user", uselist=False)
    sessions      = relationship("ChatSession", back_populates="user")
    documents     = relationship("Document", back_populates="user")
    notifications = relationship("Notification", back_populates="user")

class FinancialProfile(Base):
    __tablename__ = "financial_profiles"
    id                 = Column(Integer, primary_key=True)
    user_id            = Column(Integer, ForeignKey("users.id"), unique=True)
    annual_income      = Column(Float, default=0)
    employment_type    = Column(String, default="salaried")
    hra_received       = Column(Float, default=0)
    rent_paid          = Column(Float, default=0)
    ppf_investment     = Column(Float, default=0)
    elss_investment    = Column(Float, default=0)
    life_insurance     = Column(Float, default=0)
    health_insurance   = Column(Float, default=0)
    nps_contribution   = Column(Float, default=0)
    home_loan_interest = Column(Float, default=0)
    education_loan_int = Column(Float, default=0)
    donations          = Column(Float, default=0)
    city_type          = Column(String, default="metro")
    age                = Column(Integer, default=30)
    updated_at         = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    user = relationship("User", back_populates="profile")

class ChatSession(Base):
    __tablename__ = "chat_sessions"
    id         = Column(Integer, primary_key=True)
    user_id    = Column(Integer, ForeignKey("users.id"))
    title      = Column(String, default="New Chat")
    created_at = Column(DateTime, default=datetime.utcnow)
    user       = relationship("User", back_populates="sessions")
    messages   = relationship("ChatMessage", back_populates="session")

class ChatMessage(Base):
    __tablename__ = "chat_messages"
    id              = Column(Integer, primary_key=True)
    session_id      = Column(Integer, ForeignKey("chat_sessions.id"))
    user_id         = Column(Integer, ForeignKey("users.id"))
    role            = Column(String)  # "user" | "assistant"
    content         = Column(Text)
    attached_doc_id = Column(Integer, ForeignKey("documents.id"), nullable=True)
    created_at      = Column(DateTime, default=datetime.utcnow)
    session         = relationship("ChatSession", back_populates="messages")

class Document(Base):
    __tablename__ = "documents"
    id             = Column(Integer, primary_key=True)
    user_id        = Column(Integer, ForeignKey("users.id"))
    filename       = Column(String)
    stored_path    = Column(String)
    doc_type       = Column(String, default="form16")
    ocr_text       = Column(Text, default="")
    extracted_data = Column(JSON, default=dict)
    is_indexed     = Column(Boolean, default=False)
    uploaded_at    = Column(DateTime, default=datetime.utcnow)
    user           = relationship("User", back_populates="documents")

class Notification(Base):
    __tablename__ = "notifications"
    id         = Column(Integer, primary_key=True)
    user_id    = Column(Integer, ForeignKey("users.id"))
    title      = Column(String)
    message    = Column(Text)
    notif_type = Column(String, default="reminder")  # deadline/missing_doc/tip
    is_read    = Column(Boolean, default=False)
    due_date   = Column(DateTime, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    user       = relationship("User", back_populates="notifications")