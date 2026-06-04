from pydantic_settings import BaseSettings, SettingsConfigDict
from functools import lru_cache
from pathlib import Path

ENV_PATH = Path(__file__).resolve().parents[1] / ".env"

class Settings(BaseSettings):
    # App Settings
    APP_NAME: str = "AI-Kirana Intelligence"
    DEBUG: bool = False
    
    # Database Settings
    DATABASE_URL: str
    REDIS_URL: str
    
    # Security Settings
    JWT_SECRET: str
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30
    
    # AI Settings
    GROQ_API_KEY: str

    # Configuration to load from .env file
    model_config = SettingsConfigDict(env_file=str(ENV_PATH), extra="ignore")

@lru_cache()
def get_settings():
    """
    Returns a cached instance of the settings.
    Using lru_cache ensures we don't reload the .env file on every import.
    """
    return Settings()

settings = get_settings()
