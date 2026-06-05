from sqlalchemy.orm import Session
from rag.retrieval.retriever import retrieve_business_context
from rag.memory.session_store import get_session_history, add_message_to_session
from rag.generation.prompt_builder import build_system_prompt, build_messages_payload
from rag.generation.llm_client import generate_response




async def run_rag_pipeline(db: Session, session_id: str, query: str) -> str:
    """
    Orchestrate the RAG process:
    1. Retrieve database context based on the query.
    2. Get session chat history.
    3. Construct prompt with context & history.
    4. Call the LLM.
    5. Save exchange in memory.
    """
    # 1. Retrieve context
    db_context = retrieve_business_context(db, query)
    
    # 2. Get chat history
    history = get_session_history(session_id)
    
    # 3. Build system prompt & payload
    system_prompt = build_system_prompt(db_context)
    messages = build_messages_payload(system_prompt, history, query)
    
    # 4. Generate response from Groq
    reply = await generate_response(messages)
    
    # 5. Save history
    add_message_to_session(session_id, "user", query)
    add_message_to_session(session_id, "assistant", reply)
    
    return reply
