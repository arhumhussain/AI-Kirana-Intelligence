def load_document(file_path: str) -> str:
    """
    Read text content from a local document (e.g. PDF/TXT/MD manuals).
    """
    with open(file_path, "r", encoding="utf-8") as f:
        return f.read()
