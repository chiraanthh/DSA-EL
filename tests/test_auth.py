import pytest
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)


def test_signup():
    response = client.post(
        "/signup",
        json={
            "email": "testuser@example.com",
            "password": "testpassword123"
        }
    )
    assert response.status_code in (200, 400)
    # 200 = created
    # 400 = already exists (acceptable in re-runs)


def test_login():
    response = client.post(
        "/login",
        json={
            "email": "testuser@example.com",
            "password": "testpassword123"
        }
    )
    assert response.status_code == 200

    data = response.json()
    assert "access_token" in data
    assert "refresh_token" in data
    assert data["token_type"] == "bearer"


def test_refresh():
    login = client.post(
        "/login",
        json={
            "email": "testuser@example.com",
            "password": "testpassword123"
        }
    )
    refresh_token = login.json()["refresh_token"]

    response = client.post(
        "/refresh",
        json={"refresh_token": refresh_token}
    )

    assert response.status_code == 200
    data = response.json()
    assert "access_token" in data
    assert "refresh_token" in data


def test_me():
    login = client.post(
        "/login",
        json={
            "email": "testuser@example.com",
            "password": "testpassword123"
        }
    )
    access_token = login.json()["access_token"]

    response = client.get(
        "/me",
        headers={"Authorization": f"Bearer {access_token}"}
    )

    assert response.status_code == 200
    assert "user_id" in response.json()
