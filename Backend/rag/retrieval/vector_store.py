from typing import List, Dict

class SimpleVectorStore:
    """
    A simple in-memory vector store mock.
    """
    def __init__(self):
        self.store: List[Dict] = []

    def add_documents(self, documents: List[Dict]):
        self.store.extend(documents)

    def similarity_search(self, query_vector: List[float], k: int = 4) -> List[Dict]:
        # Return mock search results (e.g. first k docs)
        return self.store[:k]

vector_store = SimpleVectorStore()
