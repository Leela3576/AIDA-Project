# tests/test_api.py
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)


def test_root():
    response = client.get("/")
    assert response.status_code == 200
    assert "message" in response.json()


def test_dashboard_endpoint_exists():
    response = client.get("/api/dashboard")
    assert response.status_code == 200
    assert "has_data" in response.json()


def test_analytics_endpoint_exists():
    response = client.get("/api/analytics")
    assert response.status_code == 200


def test_predictions_endpoint_exists():
    response = client.get("/api/predictions")
    assert response.status_code == 200


def test_upload_requires_auth():
    # No auth token provided — should be rejected
    response = client.post("/api/upload", files={"file": ("test.csv", b"a,b\n1,2", "text/csv")})
    assert response.status_code == 401


def test_ai_analyst_ask():
    response = client.post("/api/ai-analyst/ask", json={"question": "What is total revenue?"})
    assert response.status_code == 200
    assert "answer" in response.json()


def test_register_and_login_flow():
    register_res = client.post("/api/auth/register", json={
        "username": "pytestuser1",
        "email": "pytestuser1@example.com",
        "password": "TestPass123",
        "role": "Viewer",
    })
    # Either succeeds (200) or already exists from a previous run (400) — both are acceptable here
    assert register_res.status_code in (200, 400)

    login_res = client.post("/api/auth/login", json={
        "username": "pytestuser1",
        "password": "TestPass123",
    })
    assert login_res.status_code == 200
    assert "access_token" in login_res.json()