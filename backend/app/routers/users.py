# app/routers/users.py
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.user import User
from app.schemas.auth import UserOut
from app.services.auth_service import require_role

router = APIRouter()


@router.get("/api/users", response_model=list[UserOut])
def list_users(db: Session = Depends(get_db), _admin: User = Depends(require_role("Admin"))):
    return db.query(User).all()


@router.delete("/api/users/{user_id}")
def delete_user(user_id: int, db: Session = Depends(get_db), _admin: User = Depends(require_role("Admin"))):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    db.delete(user)
    db.commit()
    return {"message": f"User {user.username} deleted."}
    log_action(db, "delete_user", detail=f"Deleted user {user.username}")