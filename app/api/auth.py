from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from datetime import datetime, timedelta
from pydantic import BaseModel

from app.db.session import SessionLocal
from app.db.models import User, RefreshToken
from app.schemas.user import UserCreate, UserLogin, Token
from app.core.security import (
    hash_password,
    verify_password,
    create_access_token,
    create_refresh_token,
)
from app.core.config import settings
from app.api.deps import get_current_user_id

router = APIRouter()

# =========================
# DB DEPENDENCY
# =========================
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

# =========================
# SCHEMAS
# =========================
class RefreshRequest(BaseModel):
    refresh_token: str

# =========================
# AUTH ROUTES
# =========================

@router.post("/signup")
def signup(data: UserCreate, db: Session = Depends(get_db)):
    if db.query(User).filter(User.email == data.email).first():
        raise HTTPException(status_code=400, detail="Email already registered")

    user = User(
        email=data.email,
        password_hash=hash_password(data.password),
    )

    db.add(user)
    db.commit()
    db.refresh(user)

    return {"message": "User created successfully"}


@router.post("/login", response_model=Token)
def login(data: UserLogin, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == data.email).first()
    if not user or not verify_password(data.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Invalid credentials")

    # 🔐 Access token
    access_token = create_access_token(
        user.id,
        timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES),
    )

    # 🔁 Refresh token (ALWAYS UNIQUE)
    refresh_token_value = create_refresh_token(user.id)

    refresh_expires = datetime.utcnow() + timedelta(
        days=settings.REFRESH_TOKEN_EXPIRE_DAYS
    )

    db_token = RefreshToken(
        token=refresh_token_value,
        user_id=user.id,
        expires_at=refresh_expires,
        revoked=False,  # ✅ BOOLEAN
    )

    db.add(db_token)
    db.commit()

    return {
        "access_token": access_token,
        "refresh_token": refresh_token_value,
        "token_type": "bearer",
    }


@router.post("/refresh")
def refresh(data: RefreshRequest, db: Session = Depends(get_db)):
    token_entry = (
        db.query(RefreshToken)
        .filter(
            RefreshToken.token == data.refresh_token,
            RefreshToken.revoked.is_(False),  # ✅ POSTGRES SAFE
        )
        .first()
    )

    if not token_entry:
        raise HTTPException(status_code=401, detail="Invalid refresh token")

    if token_entry.expires_at < datetime.utcnow():
        raise HTTPException(status_code=401, detail="Refresh token expired")

    # 🔄 Revoke old refresh token
    token_entry.revoked = True

    # 🆕 New tokens
    new_access_token = create_access_token(
        token_entry.user_id,
        timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES),
    )

    new_refresh_token = create_refresh_token(token_entry.user_id)

    db.add(
        RefreshToken(
            token=new_refresh_token,
            user_id=token_entry.user_id,
            expires_at=datetime.utcnow()
            + timedelta(days=settings.REFRESH_TOKEN_EXPIRE_DAYS),
            revoked=False,
        )
    )

    db.commit()

    return {
        "access_token": new_access_token,
        "refresh_token": new_refresh_token,
    }


@router.post("/logout")
def logout(data: RefreshRequest, db: Session = Depends(get_db)):
    token_entry = (
        db.query(RefreshToken)
        .filter(
            RefreshToken.token == data.refresh_token,
            RefreshToken.revoked.is_(False),
        )
        .first()
    )

    if not token_entry:
        raise HTTPException(status_code=401, detail="Invalid refresh token")

    token_entry.revoked = True
    db.commit()

    return {"message": "Logged out successfully"}


@router.get("/me")
def me(user_id: int = Depends(get_current_user_id)):
    return {"user_id": user_id}
