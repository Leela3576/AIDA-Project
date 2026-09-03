# app/services/data_processor.py
import io
import pandas as pd
import numpy as np

REQUIRED_COLUMNS = ["date", "product", "category", "region", "quantity", "price"]


def load_dataframe(filename: str, contents: bytes) -> pd.DataFrame:
    """Read raw uploaded file bytes into a pandas DataFrame, based on extension."""
    if filename.endswith(".csv"):
        return pd.read_csv(io.BytesIO(contents))
    elif filename.endswith(".xlsx") or filename.endswith(".xls"):
        return pd.read_excel(io.BytesIO(contents))
    elif filename.endswith(".json"):
        return pd.read_json(io.BytesIO(contents))
    else:
        raise ValueError("Unsupported file type. Please upload a CSV, Excel, or JSON file.")


def detect_type_issues(df: pd.DataFrame) -> list:
    """Flag text columns whose values are mostly numeric-looking (likely mistyped)."""
    flagged = []
    for col in df.select_dtypes(include="object").columns:
        non_null = df[col].dropna()
        if len(non_null) == 0:
            continue
        numeric_like = pd.to_numeric(non_null, errors="coerce").notna().sum()
        if numeric_like / len(non_null) > 0.8:
            flagged.append(col)
    return flagged


def count_outliers(df: pd.DataFrame) -> int:
    """Count outlier values across all numeric columns using the IQR method."""
    total_outliers = 0
    numeric_cols = df.select_dtypes(include=[np.number]).columns
    for col in numeric_cols:
        non_null = df[col].dropna()
        if len(non_null) == 0:
            continue
        q1 = non_null.quantile(0.25)
        q3 = non_null.quantile(0.75)
        iqr = q3 - q1
        lower_bound = q1 - 1.5 * iqr
        upper_bound = q3 + 1.5 * iqr
        total_outliers += int(((df[col] < lower_bound) | (df[col] > upper_bound)).sum())
    return total_outliers


def check_required_columns(df: pd.DataFrame) -> list:
    """Return which of the expected sales-data columns are missing (case-insensitive)."""
    lower_columns = [c.lower() for c in df.columns]
    return [col for col in REQUIRED_COLUMNS if col not in lower_columns]


def analyze_quality(df: pd.DataFrame) -> dict:
    """Run all data-quality checks on a DataFrame and return a summary report."""
    total_rows = len(df)
    total_columns = len(df.columns)
    total_cells = max(total_rows * total_columns, 1)

    missing_values = int(df.isnull().sum().sum())
    duplicate_rows = int(df.duplicated().sum())
    empty_columns = [col for col in df.columns if df[col].isnull().all()]
    type_issues = detect_type_issues(df)
    outliers = count_outliers(df)
    invalid_records = int(df.isnull().any(axis=1).sum())
    missing_required_columns = check_required_columns(df)

    total_issues = missing_values + duplicate_rows + invalid_records + outliers + len(type_issues)
    quality_score = round(max(0, 100 - (total_issues / total_cells) * 100), 1)

    missing_value_percent = round((missing_values / total_cells) * 100, 1)
    duplicate_percent = round((duplicate_rows / max(total_rows, 1)) * 100, 1)
    invalid_percent = round((invalid_records / max(total_rows, 1)) * 100, 1)
    completeness_percent = round(100 - missing_value_percent, 1)

    return {
        "rows": total_rows,
        "columns": total_columns,
        "missing_values": missing_values,
        "duplicate_rows": duplicate_rows,
        "empty_columns": empty_columns,
        "type_issues": type_issues,
        "invalid_records": invalid_records,
        "outliers": outliers,
        "missing_required_columns": missing_required_columns,
        "quality_score": quality_score,
        "missing_value_percent": missing_value_percent,
        "duplicate_percent": duplicate_percent,
        "invalid_percent": invalid_percent,
        "completeness_percent": completeness_percent,
    }