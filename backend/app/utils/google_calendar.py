import os
from datetime import datetime, timedelta
from google.oauth2.credentials import Credentials
from google_auth_oauthlib.flow import Flow
from google.auth.transport.requests import Request
from googleapiclient.discovery import build

# Ideally these should be in .env
# For this demo, we assume the user puts 'credentials.json' in the backend root
SCOPES = ['https://www.googleapis.com/auth/calendar.events']

def get_calendar_service(token_info):
    creds = Credentials.from_authorized_user_info(token_info, SCOPES)
    if not creds.valid:
        if creds.expired and creds.refresh_token:
            creds.refresh(Request())
    
    service = build('calendar', 'v3', credentials=creds)
    return service

def create_calendar_event(service, task):
    event = {
        'summary': task.title,
        'description': task.description,
        'start': {
            'dateTime': task.scheduled_for.isoformat() if task.scheduled_for else datetime.utcnow().isoformat(),
            'timeZone': 'UTC',
        },
        'end': {
            'dateTime': (task.scheduled_for + timedelta(minutes=task.estimated_minutes)).isoformat() if task.scheduled_for else (datetime.utcnow() + timedelta(minutes=30)).isoformat(),
            'timeZone': 'UTC',
        },
    }
    
    event = service.events().insert(calendarId='primary', body=event).execute()
    return event.get('id')
