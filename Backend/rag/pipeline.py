from sqlalchemy.orm import Session
from rag.retrieval.retriever import retrieve_business_context
from rag.memory.session_store import get_session_history, add_message_to_session
from rag.generation.prompt_builder import build_system_prompt, build_messages_payload
from rag.generation.llm_client import generate_response


def is_shop_query(query: str) -> bool:
    """
    Rudimentary intent classifier to determine whether the user's query
    is related to the shop domain (inventory, sales, suppliers, alerts, etc.).
    Uses keyword matching for now; can be replaced by a trained classifier later.
    """
    if not query:
        return False
    q = query.lower()
    shop_keywords = [
        "product",
        "products",
        "inventory",
        "stock",
        "item",
        "items",
        "qty",
        "quantity",
        "sale",
        "sales",
        "revenue",
        "sold",
        "transaction",
        "supplier",
        "vendor",
        "order",
        "price",
        "restock",
        "alert",
        "threshold",
        "report",
        "analytics",
        "dashboard",
        "profit",
        "loss",
    ]
    return any(k in q for k in shop_keywords)

async def run_rag_pipeline(db: Session, session_id: str, query: str) -> str:
    """
    Orchestrate the RAG process:
    1. Retrieve database context based on the query.
    2. Get session chat history.
    3. Construct prompt with context & history.
    4. Call the LLM.
    5. Save exchange in memory.
    """
    # If the user query is not about the shop domain, short-circuit and
    # avoid calling the retriever/LLM. This prevents the assistant from
    # answering unrelated questions.
    if not is_shop_query(query):
        return (
            "I can only answer questions related to this shop (inventory, sales, "
            "suppliers, alerts, reports). Please ask a shop-related question."
        )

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
