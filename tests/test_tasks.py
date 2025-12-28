from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)


def signup_and_login():
    # signup (ignore if already exists)
    client.post(
        "/signup",
        json={
            "email": "taskuser@example.com",
            "password": "taskpassword123",
        },
    )

    # login
    response = client.post(
        "/login",
        json={
            "email": "taskuser@example.com",
            "password": "taskpassword123",
        },
    )

    assert response.status_code == 200
    data = response.json()
    assert "access_token" in data

    return data["access_token"]


def test_create_task():
    token = signup_and_login()

    response = client.post(
        "/tasks",
        headers={"Authorization": f"Bearer {token}"},
        json={
            "title": "Test Task",
            "description": "This is a test task",
        },
    )

    assert response.status_code == 200
    data = response.json()
    assert data["title"] == "Test Task"
    assert data["is_completed"] is False


def test_get_tasks():
    token = signup_and_login()

    response = client.get(
        "/tasks",
        headers={"Authorization": f"Bearer {token}"},
    )

    assert response.status_code == 200
    assert isinstance(response.json(), list)


def test_update_task():
    token = signup_and_login()

    # create task
    create = client.post(
        "/tasks",
        headers={"Authorization": f"Bearer {token}"},
        json={
            "title": "Update Task",
            "description": "To be updated",
        },
    )

    task_id = create.json()["id"]

    # update task
    response = client.put(
        f"/tasks/{task_id}",
        headers={"Authorization": f"Bearer {token}"},
        json={
            "title": "Updated Task",
            "description": "Updated description",
            "is_completed": True,
        },
    )

    assert response.status_code == 200
    data = response.json()
    assert data["is_completed"] is True
    assert data["title"] == "Updated Task"


def test_delete_task():
    token = signup_and_login()

    # create task
    create = client.post(
        "/tasks",
        headers={"Authorization": f"Bearer {token}"},
        json={
            "title": "Delete Task",
            "description": "To be deleted",
        },
    )

    task_id = create.json()["id"]

    # delete task
    response = client.delete(
        f"/tasks/{task_id}",
        headers={"Authorization": f"Bearer {token}"},
    )

    assert response.status_code == 200
    assert response.json()["message"] == "Task deleted successfully"
