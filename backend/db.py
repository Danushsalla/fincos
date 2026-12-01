"""SQLite persistence layer for MoneyMood."""

import os
import sqlite3
from typing import Any, Dict, List, Optional

from sample_data import SAMPLE_MONTHLY_INCOME, get_sample_transactions

DEFAULT_DB_PATH = os.path.join(os.path.dirname(__file__), "moneymood.db")


def get_db_path() -> str:
    return os.environ.get("DATABASE_PATH", DEFAULT_DB_PATH)


def get_connection() -> sqlite3.Connection:
    conn = sqlite3.connect(get_db_path())
    conn.row_factory = sqlite3.Row
    return conn


def init_db() -> None:
    """Create tables if they do not exist and ensure default settings."""
    with get_connection() as conn:
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS transactions (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                amount REAL NOT NULL,
                category TEXT NOT NULL,
                date TEXT NOT NULL,
                payment_method TEXT DEFAULT 'UPI',
                created_at TEXT DEFAULT CURRENT_TIMESTAMP
            )
            """
        )
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS settings (
                key TEXT PRIMARY KEY,
                value TEXT NOT NULL
            )
            """
        )
        cur = conn.execute("SELECT value FROM settings WHERE key = 'monthly_income'")
        if cur.fetchone() is None:
            conn.execute(
                "INSERT INTO settings (key, value) VALUES ('monthly_income', ?)",
                (str(SAMPLE_MONTHLY_INCOME),),
            )
        conn.commit()


def get_monthly_income() -> float:
    with get_connection() as conn:
        row = conn.execute(
            "SELECT value FROM settings WHERE key = 'monthly_income'"
        ).fetchone()
        if row is None:
            return SAMPLE_MONTHLY_INCOME
        try:
            return max(0.0, float(row["value"]))
        except (ValueError, TypeError):
            return SAMPLE_MONTHLY_INCOME


def set_monthly_income(income: float) -> float:
    clean_income = max(0.0, float(income))
    with get_connection() as conn:
        conn.execute(
            """
            INSERT INTO settings (key, value) VALUES ('monthly_income', ?)
            ON CONFLICT(key) DO UPDATE SET value = excluded.value
            """,
            (str(clean_income),),
        )
        conn.commit()
    return clean_income


def list_transactions() -> List[Dict[str, Any]]:
    with get_connection() as conn:
        rows = conn.execute(
            """
            SELECT id, name, amount, category, date, payment_method
            FROM transactions
            ORDER BY date DESC, id DESC
            """
        ).fetchall()
        return [dict(r) for r in rows]


def add_transaction(
    name: str,
    amount: float,
    category: str,
    date: str,
    payment_method: str = "UPI",
) -> Dict[str, Any]:
    with get_connection() as conn:
        cur = conn.execute(
            """
            INSERT INTO transactions (name, amount, category, date, payment_method)
            VALUES (?, ?, ?, ?, ?)
            """,
            (name.strip(), float(amount), category, date, payment_method or "UPI"),
        )
        conn.commit()
        row = conn.execute(
            "SELECT id, name, amount, category, date, payment_method FROM transactions WHERE id = ?",
            (cur.lastrowid,),
        ).fetchone()
        return dict(row)


def bulk_add_transactions(items: List[Dict[str, Any]]) -> int:
    if not items:
        return 0
    with get_connection() as conn:
        conn.executemany(
            """
            INSERT INTO transactions (name, amount, category, date, payment_method)
            VALUES (?, ?, ?, ?, ?)
            """,
            [
                (
                    item["name"].strip(),
                    float(item["amount"]),
                    item["category"],
                    item["date"],
                    item.get("payment_method") or "UPI",
                )
                for item in items
            ],
        )
        conn.commit()
    return len(items)


def update_transaction(
    tx_id: int,
    name: str,
    amount: float,
    category: str,
    date: str,
    payment_method: str = "UPI",
) -> Optional[Dict[str, Any]]:
    with get_connection() as conn:
        cur = conn.execute(
            """
            UPDATE transactions
            SET name = ?, amount = ?, category = ?, date = ?, payment_method = ?
            WHERE id = ?
            """,
            (name.strip(), float(amount), category, date, payment_method or "UPI", tx_id),
        )
        conn.commit()
        if cur.rowcount == 0:
            return None
        row = conn.execute(
            "SELECT id, name, amount, category, date, payment_method FROM transactions WHERE id = ?",
            (tx_id,),
        ).fetchone()
        return dict(row) if row else None


def delete_transaction(tx_id: int) -> bool:
    with get_connection() as conn:
        cur = conn.execute("DELETE FROM transactions WHERE id = ?", (tx_id,))
        conn.commit()
        return cur.rowcount > 0


def reset_to_demo_data() -> int:
    """Clear existing transactions, restore sample income, and seed demo data."""
    sample_rows = get_sample_transactions()
    with get_connection() as conn:
        conn.execute("DELETE FROM transactions")
        conn.execute(
            """
            INSERT INTO settings (key, value) VALUES ('monthly_income', ?)
            ON CONFLICT(key) DO UPDATE SET value = excluded.value
            """,
            (str(SAMPLE_MONTHLY_INCOME),),
        )
        conn.executemany(
            """
            INSERT INTO transactions (name, amount, category, date, payment_method)
            VALUES (?, ?, ?, ?, ?)
            """,
            [
                (
                    tx["name"],
                    float(tx["amount"]),
                    tx["category"],
                    tx["date"],
                    tx.get("payment_method", "UPI"),
                )
                for tx in sample_rows
            ],
        )
        conn.commit()
    return len(sample_rows)

