from typing import List

def get_embedding(text: str) -> List[float]:
    """
    Mock embedding generator. Returns a list of 128 float values.
    """
    # Simple deterministic hash to simulate embedding vector
    val = sum(ord(c) for c in text) / 1000.0
    return [val + i * 0.01 for i in range(128)]
