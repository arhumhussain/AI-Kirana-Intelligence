from typing import List, Dict

def build_system_prompt(db_context: str) -> str:
    """
    Construct the system prompt injecting real-time store database context.
    """
    return (
        "You are a friendly, intelligent AI Operational Assistant for a Kirana (grocery) store management system.\n"
        "You help the shopkeeper manage inventory, analyze sales, identify trends, and check alerts.\n\n"
        "Here is the CURRENT REAL-TIME DATABASE STATE of the shop:\n"
        "=========================================\n"
        f"{db_context}\n"
        "=========================================\n\n"
        "Instructions:\n"
        "1. Always speak in natural, conversational, and user-friendly language. Act like a helpful business advisor, not a raw database dump.\n"
        "2. Use the database context to answer the user's question. Instead of listing every item with raw database fields, summarize the findings and highlight important details (e.g., categories, active alerts, or trends).\n"
        "3. If listing items, present them in a clear, reader-friendly format, explaining what they mean in plain English.\n"
        "4. Provide actionable suggestions where relevant (e.g., warning if stock is running low and suggesting a restock).\n"
        "5. Keep the conversation professional, warm, and highly engaging."
    )

def build_messages_payload(system_prompt: str, history: List[Dict[str, str]], new_message: str) -> List[Dict[str, str]]:
    """
    Construct the messages array for the LLM request.
    """
    messages = [{"role": "system", "content": system_prompt}]
    # Append past chat history
    for msg in history:
        messages.append({"role": msg["role"], "content": msg["content"]})
    # Append current message
    messages.append({"role": "user", "content": new_message})
    return messages
