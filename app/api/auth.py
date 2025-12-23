from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from datetime import timedelta, datetime

from app.db.session import SessionLocal
from app.db.models import User
from app.schemas.user import UserCreate, UserLogin, Token
from app.core.security import hash_password, verify_password, create_access_token, create_refresh_token
from app.core.config import settings

router = APIRouter()
from pydantic import BaseModel

class RefreshRequest(BaseModel):
    refresh_token: str

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

@router.post("/signup")
def signup(data: UserCreate, db: Session = Depends(get_db)):
    if db.query(User).filter(User.email == data.email).first():
        raise HTTPException(status_code=400, detail="Email already registered")

    user = User(
        email=data.email,
        password_hash=hash_password(data.password)
    )

    db.add(user)
    db.commit()
    db.refresh(user)

    return {"message": "User created"}
@router.post("/login", response_model=Token)
def login(data: UserLogin, db: Session = Depends(get_db)):

    user = db.query(User).filter(User.email == data.email).first()
    if not user or not verify_password(data.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Invalid credentials")

    # 1️⃣ create tokens
    access_token = create_access_token(
        user.id,
        timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    )

    refresh_token_value = create_refresh_token(user.id)

    # 2️⃣ compute expiry
    refresh_expires = datetime.utcnow() + timedelta(
        days=settings.REFRESH_TOKEN_EXPIRE_DAYS
    )

    # 3️⃣ persist refresh token
    db_token = RefreshToken(
        token=refresh_token_value,
        user_id=user.id,
        expires_at=refresh_expires,
        revoked=0
    )

    db.add(db_token)
    db.commit()

    # 4️⃣ return BOTH tokens
    return {
        "access_token": access_token,
        "refresh_token": refresh_token_value,
        "token_type": "bearer"
    }

    user = db.query(User).filter(User.email == data.email).first()

    if not user or not verify_password(data.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Invalid credentials")

    access_token = create_access_token(
        user.id,
        timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    )

    refresh_token = None
    if data.remember_me:
        refresh_token = create_access_token(
            user.id,
            timedelta(days=settings.REFRESH_TOKEN_EXPIRE_DAYS)
        )

    return {
        "access_token": access_token,
        "refresh_token": refresh_token
    }
from app.api.deps import get_current_user_id

@router.get("/me")
def me(user_id: int = Depends(get_current_user_id)):
    return {"user_id": user_id}

from jose import jwt, JWTError
from fastapi import HTTPException
from datetime import timedelta

@router.post("/refresh")
def refresh(data: RefreshRequest, db: Session = Depends(get_db)):

    token_entry = db.query(RefreshToken).filter(
        RefreshToken.token == data.refresh_token,
        RefreshToken.revoked == 0   # 🔴 REQUIRED
    ).first()

    if not token_entry:
        raise HTTPException(status_code=401, detail="Invalid refresh token")

    if token_entry.expires_at < datetime.utcnow():
        raise HTTPException(status_code=401, detail="Refresh token expired")

    # rotate
    token_entry.revoked = 1

    new_access_token = create_access_token(
        token_entry.user_id,
        timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    )

    new_refresh_token = create_refresh_token(token_entry.user_id)

    db.add(RefreshToken(
        token=new_refresh_token,
        user_id=token_entry.user_id,
        expires_at=datetime.utcnow() + timedelta(days=settings.REFRESH_TOKEN_EXPIRE_DAYS),
        revoked=0
    ))

    db.commit()

    return {
        "access_token": new_access_token,
        "refresh_token": new_refresh_token
    }

    try:
        payload = jwt.decode(
            data.refresh_token,
            settings.SECRET_KEY,
            algorithms=[settings.ALGORITHM]
        )

        user_id = payload.get("sub")
        if not user_id:
            raise HTTPException(status_code=401)

        new_access_token = create_access_token(
            int(user_id),
            timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
        )

        return {"access_token": new_access_token}

    except JWTError:
        raise HTTPException(status_code=401, detail="Invalid refresh token")

    try:
        payload = jwt.decode(
            refresh_token,
            settings.SECRET_KEY,
            algorithms=[settings.ALGORITHM]
        )

        user_id = payload.get("sub")
        if not user_id:
            raise HTTPException(status_code=401)

        new_access_token = create_access_token(
            int(user_id),
            timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
        )

        return {"access_token": new_access_token}

    except JWTError:
        raise HTTPException(status_code=401)
from fastapi import Depends
from app.api.deps import get_current_user_id

@router.get("/me")
def me(user_id: int = Depends(get_current_user_id)):
    return {"user_id": user_id}

from app.db.models import RefreshToken
from fastapi import HTTPException

@router.post("/logout")
def logout(data: RefreshRequest, db: Session = Depends(get_db)):
    token_entry = db.query(RefreshToken).filter(
        RefreshToken.token == data.refresh_token,
        RefreshToken.revoked == 0
    ).first()

    if not token_entry:
        # Token already invalid or never existed
        raise HTTPException(status_code=401, detail="Invalid refresh token")

    token_entry.revoked = 1
    db.commit()

    return {"message": "Logged out successfully"}
