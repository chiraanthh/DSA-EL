from fastapi import FastAPI
from app.api.auth import router as auth_router
from app.api.tasks import router as task_router
from app.core.config import settings
from app.db.base import Base
from app.db.session import engine

print("USING DB:", settings.DATABASE_URL)

app = FastAPI()

Base.metadata.create_all(bind=engine)
app.include_router(auth_router)
app.include_router(task_router)


