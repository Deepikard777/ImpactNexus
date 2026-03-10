# backend/services/ai_service.py

from langchain_openai import ChatOpenAI
from langchain.schema import SystemMessage, HumanMessage, AIMessage
from config import settings
import json

SYSTEM_PROMPT = """
You are TaxTwin AI, an expert Indian income tax advisor for FY 2024-25.

Explain clearly with ₹ values.
Give tax saving suggestions.

End responses with:
SUGGESTIONS:["question1","question2"]
"""

async def get_ai_response(message: str, chat_history=[], doc_context=""):

    llm = ChatOpenAI(
        model="gpt-4o-mini",
        temperature=0.2,
        api_key=settings.OPENAI_API_KEY
    )

    messages = [
        SystemMessage(content=SYSTEM_PROMPT)
    ]

    for user, ai in chat_history[-5:]:
        messages.append(HumanMessage(content=user))
        messages.append(AIMessage(content=ai))

    messages.append(HumanMessage(content=message))

    response = await llm.ainvoke(messages)

    answer = response.content
    suggestions = []

    if "SUGGESTIONS:" in answer:
        parts = answer.split("SUGGESTIONS:")
        answer = parts[0].strip()
        try:
            suggestions = json.loads(parts[1].strip())
        except:
            pass

    return {
        "answer": answer,
        "suggestions": suggestions
    }