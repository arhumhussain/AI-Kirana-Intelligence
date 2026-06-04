from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
from .config import settings
import os

# Create the SQLAlchemy engine with connection pool settings for Neon
engine = create_engine(
    settings.DATABASE_URL,
    pool_size=int(os.getenv("SQLALCHEMY_POOL_SIZE", 5)),
    max_overflow=int(os.getenv("SQLALCHEMY_MAX_OVERFLOW", 10)),
    pool_recycle=int(os.getenv("SQLALCHEMY_POOL_RECYCLE", 3600)),
    pool_pre_ping=os.getenv("SQLALCHEMY_POOL_PRE_PING", "true").lower() == "true"
)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()