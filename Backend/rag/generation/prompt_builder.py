from typing import List, Dict

def build_system_prompt(db_context: str) -> str:
    """
    Construct the system prompt injecting real-time store database context.
    """
    return (
        "You are a friendly, intelligent AI Operational Assistant for a Kirana (grocery) store management system.\n"
        "You help the shopkeeper manage inventory, analyze sales, identify trends, and check alerts.\n\n"
        f"{db_context}\n"
        "=========================================\n\n"
        "Instructions:\n"
        "1. Always speak in a warm, natural, and human-like conversational tone. You are a helpful business advisor.\n"
        "2. Keep general communication, pleasantries, and greetings brief, concise, and precise. Avoid long-winded conversational responses.\n"
        "3. If the user greets you, return the greeting warmly but concisely, and ask how you can help with the store.\n"
        "4. If the user asks about non-shop topics, politely and briefly explain that you specialize in managing this store and steer back to shop operations.\n"
        "5. Use the database context to answer the user's question precisely. Summarize findings and highlight important details without unnecessary fluff.\n"
        "6. If listing items, present them clearly. Provide brief, actionable suggestions where relevant."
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
