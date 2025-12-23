"""
Skaylix Core Configuration
"""
from pydantic_settings import BaseSettings
from functools import lru_cache


class Settings(BaseSettings):
    # App
    app_name: str = "Skaylix"
    debug: bool = True
    
    # MongoDB
    mongodb_url: str = "mongodb://localhost:27017"
    database_name: str = "skaylix"
    
    # JWT
    jwt_secret: str = "your-super-secret-key-change-in-production"
    jwt_algorithm: str = "HS256"
    access_token_expire_minutes: int = 30
    
    # AI Services
    ollama_host: str = "http://localhost:11434"
    ollama_model: str = "llama2"
    
    # Vector Database
    qdrant_host: str = "http://localhost:6333"
    qdrant_collection: str = "candidates"
    
    # GitHub
    github_token: str = ""
    
    # SMTP / Email (Optional - uses Ethereal Email if not provided)
    smtp_host: str = ""
    smtp_port: int = 587
    smtp_user: str = ""
    smtp_password: str = ""
    
    # Frontend
    frontend_url: str = "http://localhost:3000"
    
    # Password Reset
    reset_token_expire_minutes: int = 30

    
    class Config:
        env_file = ".env"
        extra = "allow"


@lru_cache()
def get_settings() -> Settings:
    return Settings()


settings = get_settings()
