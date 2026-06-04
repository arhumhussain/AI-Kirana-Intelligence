from rag.ingestion.indexer import index_document
from workers.celery_app import celery_app

@celery_app.task
def ingest_document_in_background(file_path: str):
    """
    Background task to process, chunk, embed, and index manuals or documents into the RAG vector store
    """
    print(f"Background worker: Processing document ingestion for: {file_path}...")
    try:
        index_document(file_path)
        print("Background worker: Document ingestion indexed successfully.")
        return f"Successfully indexed {file_path}"
    except Exception as e:
        print(f"Background worker: Failed document ingestion: {e}")
        raise e
