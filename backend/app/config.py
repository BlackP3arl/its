from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    database_url: str = "postgresql://postgres:postgres@localhost:5432/its_db"
    app_name: str = "ITS Document Manager"
    
    class Config:
        env_file = ".env"


settings = Settings()


