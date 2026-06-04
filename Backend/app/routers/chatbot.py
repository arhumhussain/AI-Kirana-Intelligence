from pydantic import BaseModel
from fastapi import APIRouter
from app.dependencies import DBSession, CurrentStaff
from app.services import chatbot_service

router = APIRouter()

class ChatRequest(BaseModel):
    message: str

class ChatResponse(BaseModel):
    reply: str

@router.post("/", response_model=ChatResponse)
async def chat_with_assistant(
    request: ChatRequest,
    db: DBSession,
    current_staff: CurrentStaff,
):
    """
    Chat with the AI operational assistant (powered by Groq RAG).
    """
    reply = await chatbot_service.chat_with_assistant(db, current_staff.email, request.message)
    return ChatResponse(reply=reply)
