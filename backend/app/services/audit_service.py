# app/services/audit_service.py
from sqlalchemy.orm import Session
from app.models.audit_log import AuditLog


def log_action(db: Session, action: str, username: str = None, user_id: int = None, detail: str = None):
    entry = AuditLog(user_id=user_id, username=username, action=action, detail=detail)
    db.add(entry)
    db.commit()