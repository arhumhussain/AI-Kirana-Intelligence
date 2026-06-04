from sqlalchemy.orm import Session
from rag.pipeline import run_rag_pipeline

async def chat_with_assistant(db: Session, session_id: str, message: str) -> str:
    """
    Chat with the AI operational assistant utilizing RAG pipeline for database insights.
    """
    return await run_rag_pipeline(db, session_id, message)
