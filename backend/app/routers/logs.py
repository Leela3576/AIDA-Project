# app/routers/logs.py
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.audit_log import AuditLog
from app.models.user import User
from app.services.auth_service import require_role

router = APIRouter()


@router.get("/api/logs")
def get_logs(db: Session = Depends(get_db), _admin: User = Depends(require_role("Admin"))):
    logs = db.query(AuditLog).order_by(AuditLog.timestamp.desc()).limit(100).all()
    return {
        "logs": [
            {
                "id": l.id,
                "username": l.username,
                "action": l.action,
                "detail": l.detail,
                "timestamp": l.timestamp.isoformat() if l.timestamp else None,
            }
            for l in logs
        ]
    }