from pathlib import Path

from pydantic_settings import BaseSettings


BACKEND_ROOT = Path(__file__).resolve().parents[2]


class Settings(BaseSettings):
    database_url: str
    jwt_secret: str
    jwt_algorithm: str = "HS256"
    jwt_expire_minutes: int = 10080  # 7 days
    admin_email: str
    admin_password: str
    cors_origins: str = "http://localhost:5173"
    razorpay_key_id: str
    razorpay_key_secret: str

    class Config:
        env_file = str(BACKEND_ROOT / ".env")

    @property
    def cors_origin_list(self):
        return [o.strip() for o in self.cors_origins.split(",") if o.strip()]


settings = Settings()
