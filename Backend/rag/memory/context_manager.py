from typing import List, Dict

def prune_context(history: List[Dict[str, str]], max_tokens: int = 2000) -> List[Dict[str, str]]:
    """
    Utility to prune context window size (by filtering out older messages if they exceed character/token limit).
    """
    pruned = []
    char_count = 0
    # Process from newest to oldest
    for msg in reversed(history):
        msg_len = len(msg["content"])
        if char_count + msg_len > max_tokens * 4: # Simple character-to-token heuristic
            break
        pruned.insert(0, msg)
        char_count += msg_len
    return pruned
