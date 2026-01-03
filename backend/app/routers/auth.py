from datetime import timedelta
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlmodel import Session
from pydantic import BaseModel
from app.database import get_session
from app.models import User, UserCreate, UserRead, Task
from app.auth import get_password_hash, verify_password, create_access_token, ACCESS_TOKEN_EXPIRE_MINUTES

router = APIRouter(prefix="/auth", tags=["auth"])

@router.post("/register", response_model=UserRead)
def register_user(user: UserCreate, session: Session = Depends(get_session)):
    # Check if user already exists
    existing_user = session.query(User).filter((User.username == user.username) | (User.email == user.email)).first()
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Username or email already registered"
        )
    
    hashed_password = get_password_hash(user.password)
    db_user = User.from_orm(user, update={"hashed_password": hashed_password})
    session.add(db_user)
    session.commit()
    session.refresh(db_user)
    return db_user

@router.post("/token")
def login_for_access_token(form_data: OAuth2PasswordRequestForm = Depends(), session: Session = Depends(get_session)):
    user = session.query(User).filter(User.username == form_data.username).first()
    if not user or not verify_password(form_data.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect username or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    access_token = create_access_token(
        data={"sub": user.username}, expires_delta=access_token_expires
    )
    # Return user with the token to match provided UserRead/login response structure if needed, 
    # but standard OAuth2 just returns access_token & token_type. 
    # However, frontend expects user object too.
    return {"access_token": access_token, "token_type": "bearer", "user": user}

class GoogleTokenPayload(BaseModel):
    token: str
    username: str | None = None

class Token(BaseModel):
    access_token: str
    token_type: str

import requests

@router.post("/google")
def google_auth(payload: GoogleTokenPayload, session: Session = Depends(get_session)):
    email = None
    username = None
    try:
        # Use the access token to get user info from Google
        response = requests.get(
            "https://www.googleapis.com/oauth2/v2/userinfo",
            headers={"Authorization": f"Bearer {payload.token}"}
        )
        
        if response.status_code != 200:
            raise HTTPException(status_code=400, detail="Invalid Google Access Token")
            
        user_info = response.json()
        email = user_info.get('email')
        
        if not email:
             raise HTTPException(status_code=400, detail="Google token does not contain email")

        # Basic username derivation or use provided username
        if payload.username:
            username = payload.username
        else:
            username = email.split('@')[0]
        
        # Check if user exists
        user = session.query(User).filter(User.email == email).first()
        if not user:
            # Check if username is taken if provided manually
            if payload.username:
                existing_username = session.query(User).filter(User.username == username).first()
                if existing_username:
                    raise HTTPException(status_code=400, detail="Username already taken, please choose another one.")

            # Create new user (password is random/empty since they use Google)
            user = User(
                username=username,
                email=email,
                hashed_password="GOOGLE_OAUTH_USER_NO_PASSWORD" 
            )
            session.add(user)
            session.commit()
            session.refresh(user)
            
        # Create Access Token for our app
        access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
        access_token = create_access_token(
            data={"sub": user.username}, expires_delta=access_token_expires
        )
        return {"access_token": access_token, "token_type": "bearer", "user": user}
        
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Google Auth Failed: {str(e)}")
