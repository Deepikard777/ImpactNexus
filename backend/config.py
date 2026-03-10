from pydantic_settings import BaseSettings
from typing import Optional

class Settings(BaseSettings):
    secret_key: str = "impact_nexus_secret_key_dev_mode_2025"
    database_url: str = "sqlite:///./taxtwin.db"
    chroma_db_path: str = "./knowledge_base/chroma"
    upload_dir: str = "./uploads"
    algorithm: str = "HS256"
    access_token_expire_minutes: int = 60
    openai_api_key: Optional[str] = None

    class Config:
        env_file = ".env"
        extra = "ignore"

settings = Settings()