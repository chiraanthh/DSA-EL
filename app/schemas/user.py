from pydantic import BaseModel, EmailStr

class UserCreate(BaseModel):
    email: EmailStr
    password: str

class UserLogin(UserCreate):
    remember_me: bool = False

class Token(BaseModel):
    access_token: str
    refresh_token: str | None
    token_type: str = "bearer"
