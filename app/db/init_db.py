from app.db.base import Base
from app.db.session import engine

# IMPORTANT: import models so SQLAlchemy registers them
from app.db import models  # noqa: F401


def init_db():
    Base.metadata.create_all(bind=engine)
    print("✅ Database tables created successfully")


if __name__ == "__main__":
    init_db()
