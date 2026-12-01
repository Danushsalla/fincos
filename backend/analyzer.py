"""Pandas-powered financial analytics, personality classification, Mood Score, and recommendations."""

from __future__ import annotations

import math
from typing import Any, Dict, List

import numpy as np
import pandas as pd

from sample_data import CATEGORIES, ESSENTIAL_CATEGORIES

PERSONALITY_PROFILES: Dict[str, Dict[str, Any]] = {
    "THE SAVER": {
        "name": "The Saver",
        "tagline": "Calm, deliberate, and future-focused.",
        "accent": "emerald",
        "description": (
            "You treat saving as a non-negotiable habit rather than an afterthought. "
            "Your spending stays well below your income, and non-essential splurges are rare and intentional."
        ),
        "positive_habits": [
            "Consistently preserves a strong portion of monthly income.",
            "Keeps discretionary and impulse purchases tightly controlled.",
            "Prioritizes long-term financial security over short-term trends.",
        ],
        "areas_to_improve": [
            "Ensure excess savings are invested for inflation-beating growth rather than sitting idle.",
            "Allow a guilt-free 'fun budget' so frugality stays sustainable.",
        ],
    },
    "THE SHOPAHOLIC": {
        "name": "The Shopaholic",
        "tagline": "Style-driven, spontaneous, and trend-tuned.",
        "accent": "rose",
        "description": (
            "Retail therapy and lifestyle upgrades hold a prominent place in your wallet. "
            "You enjoy discovering new products, fashion, and gadgets—often more frequently than planned."
        ),
        "positive_habits": [
            "Willing to invest in personal comfort, presentation, and quality items.",
            "High awareness of brands, deals, and lifestyle offerings.",
        ],
        "areas_to_improve": [
            "Adopt a 48-hour cooling-off rule before checking out non-essential carts.",
            "Cap monthly Shopping spend to a fixed percentage of take-home income.",
            "Audit recent purchases to spot items that rarely get used.",
        ],
    },
    "THE FOODIE": {
        "name": "The Foodie",
        "tagline": "Experiential, social, and flavor-motivated.",
        "accent": "amber",
        "description": (
            "Food is more than fuel for you—it is your favorite way to socialize, unwind, and celebrate. "
            "Dining out, specialty coffee, and food delivery make up a standout slice of your budget."
        ),
        "positive_habits": [
            "Values shared experiences and memorable meals with friends or family.",
            "Tends to keep larger big-ticket splurges lower in favor of daily culinary joys.",
        ],
        "areas_to_improve": [
            "Replace 2–3 delivery orders a week with quick batch-cooked meals.",
            "Watch out for 'micro-leaks' from daily café runs and late-night delivery fees.",
            "Set a dedicated weekend dining budget instead of ordering spontaneously.",
        ],
    },
    "THE IMPULSE SPENDER": {
        "name": "The Impulse Spender",
        "tagline": "Spontaneous, in-the-moment, and unpredictable.",
        "accent": "violet",
        "description": (
            "Your spending rhythm moves in bursts—frequent small transactions, weekend spikes, "
            "and unplanned buys that quietly add up by month-end."
        ),
        "positive_habits": [
            "Flexible and adaptable—you don't over-agonize over small everyday choices.",
            "High transaction visibility makes it easy to spot and trim quick leaks.",
        ],
        "areas_to_improve": [
            "Use a separate UPI wallet with a weekly allowance for small impulse buys.",
            "Turn off one-click checkout and promotional push notifications.",
            "Review micro-transactions (< ₹500) every Sunday evening.",
        ],
    },
    "THE SMART PLANNER": {
        "name": "The Smart Planner",
        "tagline": "Balanced, structured, and intentional.",
        "accent": "indigo",
        "description": (
            "You strike a healthy harmony between essentials, personal growth, and enjoyment. "
            "Your categories are well-diversified without extreme spikes, reflecting steady financial discipline."
        ),
        "positive_habits": [
            "Maintains a balanced split between essential needs and lifestyle wants.",
            "Avoids extreme category concentration or erratic spending swings.",
            "Demonstrates consistent, repeatable month-over-month habits.",
        ],
        "areas_to_improve": [
            "Automate monthly SIPs or savings transfers right after payday.",
            "Fine-tune recurring subscriptions to squeeze out an extra 5% savings.",
        ],
    },
    "THE TRAVEL ENTHUSIAST": {
        "name": "The Travel Enthusiast",
        "tagline": "Curious, experience-rich, and horizon-seeking.",
        "accent": "cyan",
        "description": (
            "You prioritize memories and exploration over accumulating things. "
            "A noticeable share of your discretionary budget goes toward trips, stays, and transit."
        ),
        "positive_habits": [
            "Invests in life experiences and broader perspectives rather than clutter.",
            "Often naturally trims day-to-day fluff to fund upcoming getaways.",
        ],
        "areas_to_improve": [
            "Create a dedicated 'Travel Sinking Fund' each month to avoid post-trip cash crunches.",
            "Book flights and stays 4–6 weeks ahead to capture 15–25% lower fares.",
        ],
    },
}


def _empty_analysis(monthly_income: float) -> Dict[str, Any]:
    return {
        "has_data": False,
        "summary": {
            "monthly_income": round(monthly_income, 2),
            "total_expenses": 0.0,
            "all_time_expenses": 0.0,
            "remaining_balance": round(monthly_income, 2),
            "savings_percentage": 100.0 if monthly_income > 0 else 0.0,
            "transaction_count": 0,
            "active_month": None,
            "avg_transaction": 0.0,
        },
        "category_breakdown": [],
        "monthly_spending": [],
        "spending_trends": [],
        "essential_vs_non_essential": {
            "essential": 0.0,
            "non_essential": 0.0,
            "essential_pct": 0.0,
            "non_essential_pct": 0.0,
        },
        "patterns": {
            "weekend_spend": 0.0,
            "weekday_spend": 0.0,
            "micro_tx_count": 0,
            "micro_tx_total": 0.0,
            "top_merchants": [],
        },
        "personality": {
            "primary_key": "THE SMART PLANNER",
            "primary_name": "Awaiting Data",
            "secondary_key": None,
            "secondary_name": None,
            "is_hybrid": False,
            "hybrid_label": "Add Expenses to Reveal Your Personality",
            "tagline": "Upload a CSV or load demo data to unlock your financial archetype.",
            "accent": "indigo",
            "description": "Once you add a few transactions, MoneyMood analyzes your ratios, rhythm, and categories to reveal your spending personality.",
            "why_assigned": ["No transactions recorded yet."],
            "positive_habits": ["Starting to track your spending is the #1 step toward financial clarity."],
            "areas_to_improve": ["Add at least 5–10 transactions or click 'Load Demo Data' to see full insights."],
            "all_scores": {k: 0 for k in PERSONALITY_PROFILES},
        },
        "mood_score": {
            "score": 0,
            "grade_label": "No Data",
            "explanation": "Add transactions to calculate your 0–100 Financial Mood Score.",
            "disclaimer": "Financial Mood Score is a behavioral wellness indicator—not a credit score or official financial rating.",
            "breakdown": {
                "savings_rate": {"score": 0, "max": 35, "label": "Savings Rate"},
                "essential_balance": {"score": 0, "max": 25, "label": "Needs vs Wants"},
                "category_balance": {"score": 0, "max": 20, "label": "Category Balance"},
                "consistency": {"score": 0, "max": 20, "label": "Spending Consistency"},
            },
        },
        "recommendations": [],
    }


def analyze_finances(transactions: List[Dict[str, Any]], monthly_income: float) -> Dict[str, Any]:
    """Compute complete financial analytics, personality, mood score, and recommendations."""
    monthly_income = max(0.0, float(monthly_income or 0.0))
    if not transactions:
        return _empty_analysis(monthly_income)

    df = pd.DataFrame(transactions)
    df["amount"] = pd.to_numeric(df["amount"], errors="coerce").fillna(0.0)
    df = df[df["amount"] > 0].copy()
    if df.empty:
        return _empty_analysis(monthly_income)

    df["date_dt"] = pd.to_datetime(df["date"], errors="coerce")
    df = df.dropna(subset=["date_dt"]).copy()
    if df.empty:
        return _empty_analysis(monthly_income)

    df["category"] = df["category"].apply(lambda c: c if c in CATEGORIES else "Other")
    df["month_key"] = df["date_dt"].dt.to_period("M").astype(str)
    df["month_label"] = df["date_dt"].dt.strftime("%b %Y")
    df["is_essential"] = df["category"].isin(ESSENTIAL_CATEGORIES)
    df["is_weekend"] = df["date_dt"].dt.dayofweek >= 5

    # Identify latest active month for monthly KPIs (income is monthly)
    latest_month_key = df["month_key"].max()
    month_df = df[df["month_key"] == latest_month_key].copy()
    active_month_label = month_df["month_label"].iloc[0]

    monthly_expenses = float(month_df["amount"].sum())
    all_time_expenses = float(df["amount"].sum())
    remaining_balance = monthly_income - monthly_expenses
    savings_pct = ((monthly_income - monthly_expenses) / monthly_income * 100.0) if monthly_income > 0 else 0.0

    # Category breakdown (based on latest month for actionable monthly ratios, plus all-time fallback)
    cat_grouped = (
        month_df.groupby("category", as_index=False)
        .agg(amount=("amount", "sum"), count=("amount", "count"))
        .sort_values("amount", ascending=False)
    )
    category_breakdown = [
        {
            "category": row["category"],
            "amount": round(float(row["amount"]), 2),
            "count": int(row["count"]),
            "percentage": round(float(row["amount"]) / monthly_expenses * 100.0, 1) if monthly_expenses > 0 else 0.0,
            "is_essential": row["category"] in ESSENTIAL_CATEGORIES,
        }
        for _, row in cat_grouped.iterrows()
    ]

    # Monthly spending bar chart (chronological across all recorded months)
    monthly_grouped = (
        df.groupby(["month_key", "month_label"], as_index=False)["amount"]
        .sum()
        .sort_values("month_key")
    )
    monthly_spending = [
        {
            "month_key": row["month_key"],
            "month": row["month_label"],
            "expenses": round(float(row["amount"]), 2),
            "income": round(monthly_income, 2),
            "savings": round(max(0.0, monthly_income - float(row["amount"])), 2),
        }
        for _, row in monthly_grouped.iterrows()
    ]

    # Spending trends line chart (daily cumulative & daily spend in latest month, or last 14 active dates)
    month_df["date_str"] = month_df["date_dt"].dt.strftime("%Y-%m-%d")
    daily_grouped = (
        month_df.groupby("date_str", as_index=False)
        .agg(amount=("amount", "sum"))
        .rename(columns={"date_str": "date"})
        .sort_values("date")
    )
    daily_grouped["cumulative"] = daily_grouped["amount"].cumsum()
    spending_trends = [
        {
            "date": row["date"],
            "label": pd.to_datetime(row["date"]).strftime("%d %b"),
            "amount": round(float(row["amount"]), 2),
            "cumulative": round(float(row["cumulative"]), 2),
        }
        for _, row in daily_grouped.iterrows()
    ]

    # Essential vs Non-Essential (latest month)
    essential_amt = float(month_df[month_df["is_essential"]]["amount"].sum())
    non_essential_amt = float(month_df[~month_df["is_essential"]]["amount"].sum())
    essential_pct = (essential_amt / monthly_expenses * 100.0) if monthly_expenses > 0 else 0.0
    non_essential_pct = (non_essential_amt / monthly_expenses * 100.0) if monthly_expenses > 0 else 0.0

    # Behavioral patterns
    weekend_spend = float(month_df[month_df["is_weekend"]]["amount"].sum())
    weekday_spend = float(month_df[~month_df["is_weekend"]]["amount"].sum())
    micro_df = month_df[month_df["amount"] <= 500]
    micro_tx_count = int(len(micro_df))
    micro_tx_total = float(micro_df["amount"].sum())

    top_merchants_df = (
        month_df.groupby("name", as_index=False)
        .agg(amount=("amount", "sum"), count=("amount", "count"))
        .sort_values("amount", ascending=False)
        .head(5)
    )
    top_merchants = [
        {"name": r["name"], "amount": round(float(r["amount"]), 2), "count": int(r["count"])}
        for _, r in top_merchants_df.iterrows()
    ]

    # Compute category map for personality & mood score
    cat_pct_map = {item["category"]: item["percentage"] for item in category_breakdown}
    cat_amt_map = {item["category"]: item["amount"] for item in category_breakdown}

    personality = _classify_personality(
        month_df=month_df,
        all_df=df,
        monthly_income=monthly_income,
        monthly_expenses=monthly_expenses,
        savings_pct=savings_pct,
        essential_pct=essential_pct,
        non_essential_pct=non_essential_pct,
        cat_pct_map=cat_pct_map,
        cat_amt_map=cat_amt_map,
        micro_tx_count=micro_tx_count,
        weekend_spend=weekend_spend,
    )

    mood_score = _compute_mood_score(
        month_df=month_df,
        monthly_income=monthly_income,
        monthly_expenses=monthly_expenses,
        savings_pct=savings_pct,
        essential_pct=essential_pct,
        cat_pct_map=cat_pct_map,
        micro_tx_count=micro_tx_count,
    )

    recommendations = _generate_recommendations(
        monthly_income=monthly_income,
        monthly_expenses=monthly_expenses,
        savings_pct=savings_pct,
        cat_amt_map=cat_amt_map,
        cat_pct_map=cat_pct_map,
        micro_tx_count=micro_tx_count,
        micro_tx_total=micro_tx_total,
    )

    return {
        "has_data": True,
        "summary": {
            "monthly_income": round(monthly_income, 2),
            "total_expenses": round(monthly_expenses, 2),
            "all_time_expenses": round(all_time_expenses, 2),
            "remaining_balance": round(remaining_balance, 2),
            "savings_percentage": round(savings_pct, 1),
            "transaction_count": int(len(df)),
            "month_transaction_count": int(len(month_df)),
            "active_month": active_month_label,
            "avg_transaction": round(float(month_df["amount"].mean()), 2),
        },
        "category_breakdown": category_breakdown,
        "monthly_spending": monthly_spending,
        "spending_trends": spending_trends,
        "essential_vs_non_essential": {
            "essential": round(essential_amt, 2),
            "non_essential": round(non_essential_amt, 2),
            "essential_pct": round(essential_pct, 1),
            "non_essential_pct": round(non_essential_pct, 1),
        },
        "patterns": {
            "weekend_spend": round(weekend_spend, 2),
            "weekday_spend": round(weekday_spend, 2),
            "micro_tx_count": micro_tx_count,
            "micro_tx_total": round(micro_tx_total, 2),
            "top_merchants": top_merchants,
        },
        "personality": personality,
        "mood_score": mood_score,
        "recommendations": recommendations,
    }


def _classify_personality(
    month_df: pd.DataFrame,
    all_df: pd.DataFrame,
    monthly_income: float,
    monthly_expenses: float,
    savings_pct: float,
    essential_pct: float,
    non_essential_pct: float,
    cat_pct_map: Dict[str, float],
    cat_amt_map: Dict[str, float],
    micro_tx_count: int,
    weekend_spend: float,
) -> Dict[str, Any]:
    """Transparent, explainable multi-axis scoring across all 6 archetypes."""
    food_pct = cat_pct_map.get("Food", 0.0)
    shopping_pct = cat_pct_map.get("Shopping", 0.0)
    entertainment_pct = cat_pct_map.get("Entertainment", 0.0)
    # Include all-time travel ratio too so occasional trips still register
    all_total = float(all_df["amount"].sum())
    all_travel_pct = (
        float(all_df[all_df["category"] == "Travel"]["amount"].sum()) / all_total * 100.0
        if all_total > 0
        else 0.0
    )
    travel_pct = max(cat_pct_map.get("Travel", 0.0), all_travel_pct)

    tx_count = max(1, len(month_df))
    micro_ratio = micro_tx_count / tx_count
    weekend_ratio = (weekend_spend / monthly_expenses * 100.0) if monthly_expenses > 0 else 0.0

    # Daily spending volatility (coefficient of variation)
    daily_sums = month_df.groupby(month_df["date_dt"].dt.date)["amount"].sum()
    cv = float(daily_sums.std() / daily_sums.mean()) if len(daily_sums) > 1 and daily_sums.mean() > 0 else 0.5

    # Category entropy (diversity)
    probs = [p / 100.0 for p in cat_pct_map.values() if p > 0]
    entropy = -sum(p * math.log(p) for p in probs) if len(probs) > 1 else 0.0
    max_entropy = math.log(len(probs)) if len(probs) > 1 else 1.0
    balance_index = (entropy / max_entropy) if max_entropy > 0 else 0.5

    # 1. THE SAVER (0-100)
    saver_score = 0.0
    if savings_pct >= 35:
        saver_score += 55
    elif savings_pct >= 25:
        saver_score += 42
    elif savings_pct >= 15:
        saver_score += 28
    elif savings_pct > 0:
        saver_score += 12
    saver_score += max(0.0, (100.0 - non_essential_pct) * 0.35)
    if shopping_pct < 12 and entertainment_pct < 10:
        saver_score += 10

    # 2. THE SHOPAHOLIC (0-100)
    shopaholic_score = min(100.0, shopping_pct * 2.6 + (entertainment_pct * 0.7) + (15 if non_essential_pct > 50 else 0))

    # 3. THE FOODIE (0-100)
    food_tx_count = int((month_df["category"] == "Food").sum())
    foodie_score = min(100.0, food_pct * 2.5 + min(25.0, food_tx_count * 2.8))

    # 4. THE IMPULSE SPENDER (0-100)
    impulse_score = min(
        100.0,
        micro_ratio * 55.0
        + min(25.0, cv * 15.0)
        + (15.0 if weekend_ratio > 35 else 5.0)
        + (10.0 if savings_pct < 15 else 0.0),
    )

    # 5. THE SMART PLANNER (0-100)
    planner_score = (
        (35.0 if 18.0 <= savings_pct <= 55.0 else (20.0 if savings_pct > 10 else 5.0))
        + balance_index * 30.0
        + (20.0 if 45.0 <= essential_pct <= 75.0 else 10.0)
        + (15.0 if cv < 1.3 else 5.0)
    )

    # 6. THE TRAVEL ENTHUSIAST (0-100)
    travel_score = min(100.0, travel_pct * 3.4 + (10.0 if cat_amt_map.get("Travel", 0) > 3000 or all_travel_pct > 5 else 0.0))

    scores = {
        "THE SAVER": round(min(99.0, max(5.0, saver_score)), 1),
        "THE SHOPAHOLIC": round(min(99.0, max(5.0, shopaholic_score)), 1),
        "THE FOODIE": round(min(99.0, max(5.0, foodie_score)), 1),
        "THE IMPULSE SPENDER": round(min(99.0, max(5.0, impulse_score)), 1),
        "THE SMART PLANNER": round(min(99.0, max(5.0, planner_score)), 1),
        "THE TRAVEL ENTHUSIAST": round(min(99.0, max(5.0, travel_score)), 1),
    }

    ranked = sorted(scores.items(), key=lambda x: x[1], reverse=True)
    primary_key, primary_val = ranked[0]
    secondary_key, secondary_val = ranked[1]

    is_hybrid = secondary_val >= 45.0 and secondary_val >= (primary_val * 0.72)
    primary_profile = PERSONALITY_PROFILES[primary_key]
    secondary_profile = PERSONALITY_PROFILES[secondary_key] if is_hybrid else None

    hybrid_label = (
        f"{primary_profile['name']} × {secondary_profile['name'].replace('The ', '')}"
        if is_hybrid and secondary_profile
        else primary_profile["name"]
    )

    # Explainable reasons backed by actual numbers
    why_assigned = []
    if primary_key == "THE FOODIE" or (is_hybrid and secondary_key == "THE FOODIE"):
        why_assigned.append(
            f"Food accounts for {food_pct:.1f}% (₹{cat_amt_map.get('Food', 0):,.0f}) across {food_tx_count} transactions this month."
        )
    if primary_key == "THE SAVER" or (is_hybrid and secondary_key == "THE SAVER"):
        why_assigned.append(
            f"You are saving {savings_pct:.1f}% of your ₹{monthly_income:,.0f} monthly income."
        )
    if primary_key == "THE SHOPAHOLIC" or (is_hybrid and secondary_key == "THE SHOPAHOLIC"):
        why_assigned.append(
            f"Shopping represents {shopping_pct:.1f}% (₹{cat_amt_map.get('Shopping', 0):,.0f}) of your monthly spending."
        )
    if primary_key == "THE IMPULSE SPENDER" or (is_hybrid and secondary_key == "THE IMPULSE SPENDER"):
        why_assigned.append(
            f"{micro_tx_count} of {tx_count} transactions ({micro_ratio*100:.0f}%) are small micro-spends ≤ ₹500, and {weekend_ratio:.0f}% of spending happens on weekends."
        )
    if primary_key == "THE SMART PLANNER" or (is_hybrid and secondary_key == "THE SMART PLANNER"):
        why_assigned.append(
            f"Balanced allocation ({essential_pct:.1f}% essentials vs. {non_essential_pct:.1f}% lifestyle) with a {savings_pct:.1f}% savings cushion."
        )
    if primary_key == "THE TRAVEL ENTHUSIAST" or (is_hybrid and secondary_key == "THE TRAVEL ENTHUSIAST"):
        why_assigned.append(
            f"Travel & getaways represent {travel_pct:.1f}% of your overall spending."
        )

    if not why_assigned:
        why_assigned.append(
            f"Based on your {savings_pct:.1f}% savings rate and {essential_pct:.1f}% essential spending ratio."
        )

    return {
        "primary_key": primary_key,
        "primary_name": primary_profile["name"],
        "secondary_key": secondary_key if is_hybrid else None,
        "secondary_name": secondary_profile["name"] if secondary_profile else None,
        "is_hybrid": is_hybrid,
        "hybrid_label": hybrid_label,
        "tagline": primary_profile["tagline"],
        "accent": primary_profile["accent"],
        "description": primary_profile["description"],
        "why_assigned": why_assigned,
        "positive_habits": primary_profile["positive_habits"],
        "areas_to_improve": primary_profile["areas_to_improve"],
        "all_scores": scores,
    }


def _compute_mood_score(
    month_df: pd.DataFrame,
    monthly_income: float,
    monthly_expenses: float,
    savings_pct: float,
    essential_pct: float,
    cat_pct_map: Dict[str, float],
    micro_tx_count: int,
) -> Dict[str, Any]:
    """Compute 0–100 Financial Mood Score from 4 transparent components."""
    # 1. Savings Percentage (0-35)
    if monthly_income <= 0:
        savings_pts = 10.0
    elif savings_pct >= 30:
        savings_pts = 35.0
    elif savings_pct >= 20:
        savings_pts = 28.0 + (savings_pct - 20.0) * 0.7
    elif savings_pct >= 10:
        savings_pts = 18.0 + (savings_pct - 10.0) * 1.0
    elif savings_pct > 0:
        savings_pts = savings_pct * 1.8
    else:
        savings_pts = 0.0

    # 2. Essential vs Non-Essential Balance (0-25)
    # Ideal essential ratio is ~50-70% of expenses (leaving room for savings)
    if 45 <= essential_pct <= 75:
        essential_pts = 25.0
    elif essential_pct > 75:
        essential_pts = max(12.0, 25.0 - (essential_pct - 75.0) * 0.4)
    else:
        essential_pts = max(6.0, 25.0 - (45.0 - essential_pct) * 0.5)

    # 3. Spending Balance / Category Diversification (0-20)
    probs = [p / 100.0 for p in cat_pct_map.values() if p > 0]
    if len(probs) > 1:
        entropy = -sum(p * math.log(p) for p in probs)
        balance_pts = min(20.0, (entropy / math.log(len(probs))) * 20.0)
    else:
        balance_pts = 8.0

    # 4. Spending Consistency (0-20)
    tx_count = max(1, len(month_df))
    micro_ratio = micro_tx_count / tx_count
    consistency_pts = max(6.0, 20.0 - micro_ratio * 18.0)

    total = int(round(min(100.0, max(0.0, savings_pts + essential_pts + balance_pts + consistency_pts))))

    if total >= 80:
        grade_label = "Thriving"
        explanation = "Your finances are in a calm, resilient zone—strong savings and balanced category habits."
    elif total >= 65:
        grade_label = "Balanced"
        explanation = "Healthy financial rhythm! Trimming a few discretionary leaks could push you into the Thriving tier."
    elif total >= 45:
        grade_label = "Mindful"
        explanation = "You cover your essentials, but discretionary spikes or low savings are weighing on your score."
    else:
        grade_label = "Needs Attention"
        explanation = "Your spending is outpacing your comfort zone. Focus on curbing non-essential categories first."

    return {
        "score": total,
        "grade_label": grade_label,
        "explanation": explanation,
        "disclaimer": "Financial Mood Score is a behavioral wellness indicator—not a credit score or official financial rating.",
        "breakdown": {
            "savings_rate": {"score": round(savings_pts, 1), "max": 35, "label": "Savings Rate"},
            "essential_balance": {"score": round(essential_pts, 1), "max": 25, "label": "Needs vs Wants"},
            "category_balance": {"score": round(balance_pts, 1), "max": 20, "label": "Category Balance"},
            "consistency": {"score": round(consistency_pts, 1), "max": 20, "label": "Spending Consistency"},
        },
    }


def _generate_recommendations(
    monthly_income: float,
    monthly_expenses: float,
    savings_pct: float,
    cat_amt_map: Dict[str, float],
    cat_pct_map: Dict[str, float],
    micro_tx_count: int,
    micro_tx_total: float,
) -> List[Dict[str, Any]]:
    """Generate concrete ₹ saving recommendations grounded in actual transactions."""
    recs: List[Dict[str, Any]] = []

    food_amt = cat_amt_map.get("Food", 0.0)
    if food_amt > 2500:
        reduction = 0.15
        saved = round(food_amt * reduction)
        recs.append({
            "id": "rec-food",
            "title": "Trim Dining & Delivery by 15%",
            "category": "Food",
            "current_spending": round(food_amt, 2),
            "suggested_spending": round(food_amt - saved, 2),
            "potential_monthly_savings": saved,
            "potential_yearly_savings": saved * 12,
            "reduction_percent": 15,
            "priority": "High" if cat_pct_map.get("Food", 0) > 20 else "Medium",
            "explanation": f"You spent ₹{food_amt:,.0f} on Food ({cat_pct_map.get('Food', 0):.1f}% of expenses). Swapping 2 delivery meals a week saves ₹{saved:,}/mo.",
        })

    shopping_amt = cat_amt_map.get("Shopping", 0.0)
    if shopping_amt > 1500:
        reduction = 0.20
        saved = round(shopping_amt * reduction)
        recs.append({
            "id": "rec-shopping",
            "title": "Set a Monthly Shopping Cap (-20%)",
            "category": "Shopping",
            "current_spending": round(shopping_amt, 2),
            "suggested_spending": round(shopping_amt - saved, 2),
            "potential_monthly_savings": saved,
            "potential_yearly_savings": saved * 12,
            "reduction_percent": 20,
            "priority": "High" if cat_pct_map.get("Shopping", 0) > 18 else "Medium",
            "explanation": f"Shopping totaled ₹{shopping_amt:,.0f}. Waiting 48 hours before non-essential checkouts can free ₹{saved:,}/mo.",
        })

    ent_amt = cat_amt_map.get("Entertainment", 0.0)
    if ent_amt > 800:
        reduction = 0.20
        saved = round(ent_amt * reduction)
        recs.append({
            "id": "rec-entertainment",
            "title": "Audit Subscriptions & Outings (-20%)",
            "category": "Entertainment",
            "current_spending": round(ent_amt, 2),
            "suggested_spending": round(ent_amt - saved, 2),
            "potential_monthly_savings": saved,
            "potential_yearly_savings": saved * 12,
            "reduction_percent": 20,
            "priority": "Medium",
            "explanation": f"Entertainment stands at ₹{ent_amt:,.0f}. Rotating streaming plans and weekday matinees saves ₹{saved:,}/mo.",
        })

    if micro_tx_count >= 4 and micro_tx_total > 1000:
        saved = round(micro_tx_total * 0.25)
        recs.append({
            "id": "rec-micro",
            "title": "Tame Micro-Spends (≤ ₹500)",
            "category": "Habits",
            "current_spending": round(micro_tx_total, 2),
            "suggested_spending": round(micro_tx_total - saved, 2),
            "potential_monthly_savings": saved,
            "potential_yearly_savings": saved * 12,
            "reduction_percent": 25,
            "priority": "Medium",
            "explanation": f"You made {micro_tx_count} small purchases totaling ₹{micro_tx_total:,.0f}. Using a weekly ₹1,000 UPI allowance curbs impulse leaks.",
        })

    if monthly_income > 0 and savings_pct < 25:
        target_savings = round(monthly_income * 0.25)
        current_savings = max(0.0, monthly_income - monthly_expenses)
        gap = max(500, round(target_savings - current_savings))
        recs.append({
            "id": "rec-savings-target",
            "title": "Automate a 25% Payday Savings Rule",
            "category": "Savings",
            "current_spending": round(monthly_expenses, 2),
            "suggested_spending": round(max(0.0, monthly_expenses - gap), 2),
            "potential_monthly_savings": gap,
            "potential_yearly_savings": gap * 12,
            "reduction_percent": round(gap / monthly_expenses * 100) if monthly_expenses > 0 else 10,
            "priority": "High",
            "explanation": f"Your savings rate is {savings_pct:.1f}%. Auto-transferring ₹{gap:,} more on payday moves you to a 25% benchmark.",
        })

    return recs[:5]


def simulate_what_if(
    transactions: List[Dict[str, Any]],
    monthly_income: float,
    reductions: Dict[str, float],
) -> Dict[str, Any]:
    """Simulate category percentage reductions and return updated savings & mood score."""
    base = analyze_finances(transactions, monthly_income)
    if not base["has_data"]:
        return {
            "monthly_savings_gain": 0.0,
            "yearly_savings_gain": 0.0,
            "new_total_expenses": 0.0,
            "new_remaining_balance": monthly_income,
            "new_savings_percentage": 100.0 if monthly_income > 0 else 0.0,
            "new_mood_score": 0,
        }

    cat_map = {c["category"]: c["amount"] for c in base["category_breakdown"]}
    monthly_gain = 0.0
    for cat, pct in reductions.items():
        clean_pct = max(0.0, min(80.0, float(pct or 0.0))) / 100.0
        monthly_gain += cat_map.get(cat, 0.0) * clean_pct

    base_expenses = base["summary"]["total_expenses"]
    new_expenses = max(0.0, base_expenses - monthly_gain)
    new_balance = monthly_income - new_expenses
    new_savings_pct = (new_balance / monthly_income * 100.0) if monthly_income > 0 else 0.0

    # Estimate mood score boost from improved savings rate & reduced non-essential ratio
    score_boost = min(20, int(round(monthly_gain / max(1.0, monthly_income) * 100 * 0.9)))
    new_mood_score = min(100, base["mood_score"]["score"] + score_boost)

    return {
        "monthly_savings_gain": round(monthly_gain, 2),
        "yearly_savings_gain": round(monthly_gain * 12, 2),
        "five_year_sip_projection": round(monthly_gain * (((1 + 0.01) ** 60 - 1) / 0.01), 2),
        "new_total_expenses": round(new_expenses, 2),
        "new_remaining_balance": round(new_balance, 2),
        "new_savings_percentage": round(new_savings_pct, 1),
        "new_mood_score": new_mood_score,
    }
