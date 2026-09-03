# tests/test_database.py
from app.database import SessionLocal
from app.models.dataset import Dataset


def test_dataset_crud():
    db = SessionLocal()

    # Create
    new_ds = Dataset(filename="pytest_test.csv", rows=10, columns=5, quality_score=95.0)
    db.add(new_ds)
    db.commit()
    db.refresh(new_ds)
    assert new_ds.id is not None

    # Read
    fetched = db.query(Dataset).filter(Dataset.id == new_ds.id).first()
    assert fetched is not None
    assert fetched.filename == "pytest_test.csv"

    # Update
    fetched.quality_score = 88.0
    db.commit()
    updated = db.query(Dataset).filter(Dataset.id == new_ds.id).first()
    assert updated.quality_score == 88.0

    # Delete
    db.delete(updated)
    db.commit()
    deleted_check = db.query(Dataset).filter(Dataset.id == new_ds.id).first()
    assert deleted_check is None

    db.close()