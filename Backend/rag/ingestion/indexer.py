from rag.ingestion.loader import load_document
from rag.ingestion.chunker import chunk_text
from rag.ingestion.embedder import get_embedding
from rag.retrieval.vector_store import vector_store

def index_document(file_path: str):
    """
    Load a document, chunk it, embed chunks, and index in the vector store.
    """
    text = load_document(file_path)
    chunks = chunk_text(text)
    
    docs_to_add = []
    for chunk in chunks:
        vector = get_embedding(chunk)
        docs_to_add.append({
            "text": chunk,
            "vector": vector,
            "source": file_path
        })
        
    vector_store.add_documents(docs_to_add)
    print(f"Indexed {len(chunks)} chunks from {file_path}")
