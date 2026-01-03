from fastapi import APIRouter, Depends, HTTPException, Request
from fastapi.responses import RedirectResponse
from sqlmodel import Session
from google_auth_oauthlib.flow import Flow
from app.database import get_session
from app.models import User, Task
from app.auth import get_current_user
from app.utils.google_calendar import get_calendar_service, create_calendar_event
from google.oauth2.credentials import Credentials
from googleapiclient.discovery import build
import os

router = APIRouter(prefix="/calendar", tags=["calendar"])

# In production, use explicit redirect URI
REDIRECT_URI = "http://localhost:8000/calendar/callback" 
CLIENT_SECRETS_FILE = "client_secret.json" # User must provide this
SCOPES = ['https://www.googleapis.com/auth/calendar.events']

@router.get("/auth")
def calendar_auth():
    if not os.path.exists(CLIENT_SECRETS_FILE):
        raise HTTPException(status_code=500, detail="client_secret.json not found on server")
        
    flow = Flow.from_client_secrets_file(
        CLIENT_SECRETS_FILE, scopes=SCOPES, redirect_uri=REDIRECT_URI)
    
    authorization_url, state = flow.authorization_url(
        access_type='offline',
        include_granted_scopes='true')
    
    return {"auth_url": authorization_url}

@router.get("/callback")
def calendar_callback(code: str, request: Request):
    if not os.path.exists(CLIENT_SECRETS_FILE):
        raise HTTPException(status_code=500, detail="client_secret.json not found")
        
    flow = Flow.from_client_secrets_file(
        CLIENT_SECRETS_FILE, scopes=SCOPES, redirect_uri=REDIRECT_URI)
    
    flow.fetch_token(code=code)
    credentials = flow.credentials
    
    # In a real app, store these credentials in the DB associated with the user
    # For this demo, we'll return them (NOT SECURE for production) but sufficient for POC
    # Or better, store in a session/cookie. 
    # Let's just return a success message and maybe the token to store in frontend for now?
    # Actually, we need to store them to use them.
    
    return {
        "message": "Authentication successful! You can now sync tasks.",
        "token": credentials.token,
        "refresh_token": credentials.refresh_token,
        "token_uri": credentials.token_uri,
        "client_id": credentials.client_id,
        "client_secret": credentials.client_secret,
        "scopes": credentials.scopes
    }

from pydantic import BaseModel

class TokenPayload(BaseModel):
    access_token: str

@router.post("/sync/{task_id}")
def sync_task(task_id: int, payload: TokenPayload, session: Session = Depends(get_session), current_user: User = Depends(get_current_user)):
    task = session.get(Task, task_id)
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    
    if task.calendar_event_id:
         return {"status": "already_synced", "event_id": task.calendar_event_id}

    try:
        # Construct a temporary creds object from the access token
        creds = Credentials(token=payload.access_token) 
        service = build('calendar', 'v3', credentials=creds)
        
        event_id = create_calendar_event(service, task)
        
        task.calendar_event_id = event_id
        session.add(task)
        session.commit()
        session.refresh(task)
        
        return {"status": "synced", "event_id": event_id}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
