from typing import List, Dict

# In-memory store mapping session/staff email to their chat history
# Format: { "email@example.com": [ {"role": "user", "content": "..."}, {"role": "assistant", "content": "..."} ] }
_chat_sessions: Dict[str, List[Dict[str, str]]] = {}

def get_session_history(session_id: str) -> List[Dict[str, str]]:
    if session_id not in _chat_sessions:
        _chat_sessions[session_id] = []
    return _chat_sessions[session_id]

def add_message_to_session(session_id: str, role: str, content: str):
    history = get_session_history(session_id)
    history.append({"role": role, "content": content})
    # Keep last 10 messages for context window size limits
    if len(history) > 20:
        _chat_sessions[session_id] = history[-20:]

def clear_session(session_id: str):
    if session_id in _chat_sessions:
        _chat_sessions[session_id] = []
