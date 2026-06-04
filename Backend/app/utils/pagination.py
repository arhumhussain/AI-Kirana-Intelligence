from typing import TypeVar, Generic, Sequence
from pydantic import BaseModel

T = TypeVar("T")

class PaginatedResponse(BaseModel, Generic[T]):
    items: Sequence[T]
    total: int
    skip: int
    limit: int
    
def paginate(query, skip: int, limit: int):
    """
    Utility function to apply pagination to an SQLAlchemy query.
    Note: You still need to call .all() on the result.
    """
    return query.offset(skip).limit(limit)
