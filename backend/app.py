"""Flask API server for MoneyMood – Your Financial Personality Analyzer."""

from __future__ import annotations

import io
import os
from datetime import datetime

import pandas as pd
from dotenv import load_dotenv
from flask import Flask, Response, jsonify, request
from flask_cors import CORS

import analyzer
import db
import moodmate
from sample_data import CATEGORIES, SAMPLE_CSV_CONTENT

load_dotenv(os.path.join(os.path.dirname(__file__), "..", ".env"))

app = Flask(__name__)
CORS(app, resources={r"/api/*": {"origins": "*"}})

db.init_db()


def _normalize_category(raw: str) -> str:
    if not raw or not isinstance(raw, str):
        return "Other"
    cleaned = raw.strip().lower()
    for cat in CATEGORIES:
        if cat.lower() == cleaned:
            return cat
    aliases = {
        "dining": "Food",
        "groceries": "Food",
        "restaurant": "Food",
        "coffee": "Food",
        "transport": "Transportation",
        "commute": "Transportation",
        "uber": "Transportation",
        "fuel": "Transportation",
        "health": "Healthcare",
        "medical": "Healthcare",
        "pharmacy": "Healthcare",
        "utilities": "Bills",
        "rent": "Bills",
        "electricity": "Bills",
        "flights": "Travel",
        "vacation": "Travel",
        "movies": "Entertainment",
        "subscriptions": "Entertainment",
    }
    return aliases.get(cleaned, "Other")


def _validate_transaction_payload(data: dict):
    name = str(data.get("name", "")).strip()
    if not name:
        return None, "Transaction name is required."

    try:
        amount = float(data.get("amount", 0))
    except (ValueError, TypeError):
        return None, "Amount must be a valid number."
    if amount <= 0:
        return None, "Amount must be greater than zero."

    raw_date = str(data.get("date", "")).strip()
    if not raw_date:
        raw_date = datetime.now().strftime("%Y-%m-%d")
    else:
        parsed_dt = pd.to_datetime(raw_date, errors="coerce")
        if pd.isna(parsed_dt):
            return None, "Date must be a valid date (YYYY-MM-DD)."
        raw_date = parsed_dt.strftime("%Y-%m-%d")

    category = _normalize_category(str(data.get("category", "Other")))
    payment_method = str(data.get("payment_method", "UPI") or "UPI").strip()

    return {
        "name": name,
        "amount": round(amount, 2),
        "category": category,
        "date": raw_date,
        "payment_method": payment_method,
    }, None


def _full_dashboard_payload():
    transactions = db.list_transactions()
    monthly_income = db.get_monthly_income()
    analysis = analyzer.analyze_finances(transactions, monthly_income)
    return {
        "transactions": transactions,
        "monthly_income": monthly_income,
        "analysis": analysis,
        "categories": CATEGORIES,
        "gemini_configured": bool(os.environ.get("GEMINI_API_KEY", "").strip()),
    }


@app.route("/api/health", methods=["GET"])
def health():
    return jsonify({"status": "ok", "service": "MoneyMood API"})


@app.route("/api/dashboard", methods=["GET"])
def get_dashboard():
    return jsonify(_full_dashboard_payload())


@app.route("/api/income", methods=["PUT"])
def update_income():
    data = request.get_json(silent=True) or {}
    try:
        income = float(data.get("monthly_income", -1))
    except (ValueError, TypeError):
        return jsonify({"error": "Monthly income must be a valid number."}), 400
    if income < 0:
        return jsonify({"error": "Monthly income cannot be negative."}), 400
    db.set_monthly_income(income)
    return jsonify(_full_dashboard_payload())


@app.route("/api/transactions", methods=["GET"])
def get_transactions():
    return jsonify({"transactions": db.list_transactions()})


@app.route("/api/transactions", methods=["POST"])
def create_transaction():
    data = request.get_json(silent=True) or {}
    cleaned, err = _validate_transaction_payload(data)
    if err:
        return jsonify({"error": err}), 400
    created = db.add_transaction(**cleaned)
    payload = _full_dashboard_payload()
    payload["created"] = created
    return jsonify(payload), 201


@app.route("/api/transactions/<int:tx_id>", methods=["PUT"])
def edit_transaction(tx_id: int):
    data = request.get_json(silent=True) or {}
    cleaned, err = _validate_transaction_payload(data)
    if err:
        return jsonify({"error": err}), 400
    updated = db.update_transaction(tx_id, **cleaned)
    if not updated:
        return jsonify({"error": "Transaction not found."}), 404
    payload = _full_dashboard_payload()
    payload["updated"] = updated
    return jsonify(payload)


@app.route("/api/transactions/<int:tx_id>", methods=["DELETE"])
def remove_transaction(tx_id: int):
    deleted = db.delete_transaction(tx_id)
    if not deleted:
        return jsonify({"error": "Transaction not found."}), 404
    return jsonify(_full_dashboard_payload())


@app.route("/api/transactions/upload-csv", methods=["POST"])
def upload_csv():
    if "file" not in request.files:
        return jsonify({"error": "No CSV file uploaded."}), 400
    file = request.files["file"]
    if not file or not file.filename:
        return jsonify({"error": "Selected file is empty."}), 400

    try:
        raw_bytes = file.read()
        df = pd.read_csv(io.BytesIO(raw_bytes))
    except Exception as exc:
        return jsonify({"error": f"Could not parse CSV file: {str(exc)}"}), 400

    if df.empty:
        return jsonify({"error": "The uploaded CSV has no rows."}), 400

    # Normalize column names case-insensitively
    df.columns = [str(c).strip().lower().replace(" ", "_") for c in df.columns]
    col_aliases = {
        "description": "name",
        "title": "name",
        "merchant": "name",
        "transaction": "name",
        "transaction_name": "name",
        "cost": "amount",
        "price": "amount",
        "value": "amount",
        "payment": "payment_method",
        "method": "payment_method",
    }
    df = df.rename(columns={k: v for k, v in col_aliases.items() if k in df.columns and v not in df.columns})

    required = {"name", "amount", "category", "date"}
    missing = required - set(df.columns)
    if missing:
        return jsonify({
            "error": f"CSV is missing required columns: {', '.join(sorted(missing))}. Expected: name, amount, category, date."
        }), 400

    valid_items = []
    skipped = 0
    for _, row in df.iterrows():
        item_payload = {
            "name": "" if pd.isna(row.get("name")) else str(row.get("name")),
            "amount": row.get("amount"),
            "category": "Other" if pd.isna(row.get("category")) else str(row.get("category")),
            "date": "" if pd.isna(row.get("date")) else str(row.get("date")),
            "payment_method": "UPI" if pd.isna(row.get("payment_method")) else str(row.get("payment_method", "UPI")),
        }
        cleaned, err = _validate_transaction_payload(item_payload)
        if err:
            skipped += 1
        else:
            valid_items.append(cleaned)

    if not valid_items:
        return jsonify({"error": "No valid positive transactions found in CSV."}), 400

    imported_count = db.bulk_add_transactions(valid_items)
    payload = _full_dashboard_payload()
    payload["imported_count"] = imported_count
    payload["skipped_count"] = skipped
    return jsonify(payload)


@app.route("/api/transactions/sample-csv", methods=["GET"])
def download_sample_csv():
    return Response(
        SAMPLE_CSV_CONTENT,
        mimetype="text/csv",
        headers={"Content-Disposition": "attachment; filename=moneymood_sample_expenses.csv"},
    )


@app.route("/api/demo/load", methods=["POST"])
@app.route("/api/demo/reset", methods=["POST"])
def load_demo():
    count = db.reset_to_demo_data()
    payload = _full_dashboard_payload()
    payload["loaded_count"] = count
    return jsonify(payload)


@app.route("/api/simulate", methods=["POST"])
def simulate():
    data = request.get_json(silent=True) or {}
    reductions = data.get("reductions", {})
    if not isinstance(reductions, dict):
        return jsonify({"error": "Reductions must be an object mapping category to percentage."}), 400
    transactions = db.list_transactions()
    monthly_income = db.get_monthly_income()
    result = analyzer.simulate_what_if(transactions, monthly_income, reductions)
    return jsonify(result)


@app.route("/api/chat", methods=["POST"])
def chat():
    data = request.get_json(silent=True) or {}
    message = str(data.get("message", "")).strip()
    if not message:
        return jsonify({"error": "Please enter a message for MoodMate."}), 400
    history = data.get("history", [])
    transactions = db.list_transactions()
    monthly_income = db.get_monthly_income()
    analysis = analyzer.analyze_finances(transactions, monthly_income)
    result = moodmate.generate_moodmate_reply(message, analysis, history)
    return jsonify(result)


@app.route("/api/chat/stream", methods=["POST"])
def chat_stream():
    data = request.get_json(silent=True) or {}
    message = str(data.get("message", "")).strip()
    if not message:
        return jsonify({"error": "Please enter a message for MoodMate."}), 400
    history = data.get("history", [])
    transactions = db.list_transactions()
    monthly_income = db.get_monthly_income()
    analysis = analyzer.analyze_finances(transactions, monthly_income)
    return Response(
        moodmate.stream_moodmate_reply(message, analysis, history),
        mimetype="text/event-stream",
        headers={"Cache-Control": "no-cache", "X-Accel-Buffering": "no"},
    )


@app.route("/api/ai/pulse", methods=["POST"])
def ai_pulse():
    data = request.get_json(silent=True) or {}
    tone = str(data.get("tone", "pep")).strip().lower()
    if tone not in ("pep", "roast"):
        tone = "pep"
    transactions = db.list_transactions()
    monthly_income = db.get_monthly_income()
    analysis = analyzer.analyze_finances(transactions, monthly_income)
    return jsonify(moodmate.generate_ai_pulse(analysis, tone))


if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5055))
    debug = os.environ.get("FLASK_DEBUG", "true").lower() == "true"
    app.run(host="0.0.0.0", port=port, debug=debug)
