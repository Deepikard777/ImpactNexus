from fastapi import APIRouter
from pydantic import BaseModel

router = APIRouter()

class ChatMessage(BaseModel):
    message: str
    user_id: int | None = None
    session_id: int | None = None
    doc_id: int | None = None


def generate_tax_reply(message: str):
    msg = message.lower()

    if "80c" in msg:
        return "Section 80C allows deductions up to ₹1.5 lakh for investments like PPF, ELSS, LIC, and tax-saving FDs."

    if "hra" in msg:
        return "HRA exemption depends on salary, rent paid, and city category."

    if "nps" in msg:
        return "NPS allows an additional ₹50,000 deduction under Section 80CCD(1B)."

    return "I can help with Indian tax deductions, HRA, NPS, and tax regimes."


@router.post("/message")
async def chat_message(request: ChatMessage):

    reply = generate_tax_reply(request.message)

    return {
        "answer": reply,
        "suggestions": [
            "What is HRA exemption?",
            "Old vs New tax regime?",
            "What deductions can I claim?"
        ]
    }