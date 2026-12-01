"""MoodMate AI Financial Therapist: Gemini API with intelligent rule-based fallback."""

from __future__ import annotations

import os
import re
from typing import Any, Dict, List


def _build_context_summary(analysis: Dict[str, Any]) -> str:
    if not analysis.get("has_data"):
        return "The user has no transactions recorded yet."

    s = analysis["summary"]
    p = analysis["personality"]
    m = analysis["mood_score"]
    cats = ", ".join(
        f"{c['category']}: ₹{c['amount']:,.0f} ({c['percentage']}%)"
        for c in analysis.get("category_breakdown", [])[:6]
    )
    recs = "; ".join(
        f"{r['title']} (save ₹{r['potential_monthly_savings']:,}/mo)"
        for r in analysis.get("recommendations", [])[:4]
    )
    return (
        f"Active Month: {s['active_month']}. Monthly Income: ₹{s['monthly_income']:,.0f}. "
        f"Monthly Expenses: ₹{s['total_expenses']:,.0f}. Remaining Balance: ₹{s['remaining_balance']:,.0f}. "
        f"Savings Rate: {s['savings_percentage']}%. "
        f"Personality: {p['hybrid_label']} ({p['tagline']}). "
        f"Why: {' '.join(p['why_assigned'])}. "
        f"Financial Mood Score: {m['score']}/100 ({m['grade_label']}). "
        f"Top Categories: {cats}. "
        f"Micro-spends (<= ₹500): {analysis['patterns']['micro_tx_count']} transactions totaling ₹{analysis['patterns']['micro_tx_total']:,.0f}. "
        f"Recommendations: {recs}."
    )


def _rule_based_reply(message: str, analysis: Dict[str, Any]) -> str:
    q = message.lower().strip()

    if not analysis.get("has_data"):
        return (
            "I'm **MoodMate**, your AI Financial Therapist! Right now your ledger is empty—click "
            "**Load Demo Data** or add a few expenses (manually or via CSV) so I can read your spending "
            "personality, spot hidden leaks, and build a personalized ₹ savings plan for you."
        )

    s = analysis["summary"]
    p = analysis["personality"]
    m = analysis["mood_score"]
    cats: List[Dict[str, Any]] = analysis.get("category_breakdown", [])
    recs: List[Dict[str, Any]] = analysis.get("recommendations", [])
    patterns = analysis.get("patterns", {})

    top_cat = cats[0] if cats else None
    discretionary_cats = [c for c in cats if not c["is_essential"]]
    top_disc = discretionary_cats[0] if discretionary_cats else top_cat

    # 1. Target savings question e.g. "How can I save ₹2,000 next month?"
    amount_match = re.search(r"(?:₹|rs\.?|inr)?\s*(\d[\d,]*)", q)
    if any(w in q for w in ["save", "saving", "cut", "reduce"]) and (amount_match or "next month" in q or "how can i" in q):
        target = int(amount_match.group(1).replace(",", "")) if amount_match else 2000
        target = max(500, target)
        lines = [f"Here is a concrete, realistic plan to save **₹{target:,} next month** based on your {s['active_month']} spending:"]
        accumulated = 0
        for r in recs[:3]:
            accumulated += r["potential_monthly_savings"]
            lines.append(
                f"• **{r['title']}** → Saves **₹{r['potential_monthly_savings']:,}/mo** "
                f"(cuts {r['category']} from ₹{r['current_spending']:,.0f} to ₹{r['suggested_spending']:,.0f})."
            )
            if accumulated >= target:
                break
        if accumulated < target and top_disc:
            extra = target - accumulated
            lines.append(
                f"• Trim **{top_disc['category']}** by an extra **₹{extra:,}** using a weekly UPI cap."
            )
            accumulated += extra
        lines.append(
            f"\nTotal projected savings: **₹{accumulated:,}/month** (which lifts your savings rate from **{s['savings_percentage']}%** to **{min(95, round((s['remaining_balance'] + accumulated) / max(1, s['monthly_income']) * 100, 1))}%**)."
        )
        return "\n".join(lines)

    # 2. Specific category check e.g. "Am I spending too much on food?"
    for cat_item in cats:
        cat_name = cat_item["category"].lower()
        if cat_name in q or (cat_name == "food" and any(k in q for k in ["dining", "eat", "swiggy", "zomato", "coffee"])):
            pct = cat_item["percentage"]
            amt = cat_item["amount"]
            benchmark = 18.0 if cat_name == "food" else (12.0 if cat_name == "shopping" else 15.0)
            verdict = "higher than the healthy ~" if pct > benchmark else "well within the healthy ~"
            save_15 = round(amt * 0.15)
            return (
                f"In **{s['active_month']}**, you spent **₹{amt:,.0f}** on **{cat_item['category']}** "
                f"across **{cat_item['count']} transactions** — that's **{pct}%** of your total expenses.\n\n"
                f"That is {verdict}{benchmark:.0f}% benchmark. "
                f"If you trim {cat_item['category']} by just **15%**, you'll immediately free up **₹{save_15:,}/month** (₹{save_15*12:,}/year)."
            )

    # 3. Where am I spending the most?
    if any(w in q for w in ["most", "highest", "biggest expense", "where am i spending", "top"]):
        top3 = "\n".join(
            f"{i+1}. **{c['category']}**: ₹{c['amount']:,.0f} ({c['percentage']}% across {c['count']} txns)"
            for i, c in enumerate(cats[:3])
        )
        merchants = patterns.get("top_merchants", [])
        top_m = f"\n\nYour single biggest merchant was **{merchants[0]['name']}** (₹{merchants[0]['amount']:,.0f})." if merchants else ""
        return f"Your top spending categories in **{s['active_month']}** are:\n{top3}{top_m}"

    # 4. Personality explanation
    if any(w in q for w in ["personality", "archetype", "type", "who am i", "label"]):
        reasons = "\n".join(f"• {r}" for r in p["why_assigned"])
        return (
            f"Your financial personality is **{p['hybrid_label']}** — *{p['tagline']}*\n\n"
            f"{p['description']}\n\n**Why you got this:**\n{reasons}"
        )

    # 5. Biggest weakness / improvement
    if any(w in q for w in ["weakness", "problem", "leak", "mistake", "improve", "wrong", "bad"]):
        weakness_points = []
        if top_disc:
            weakness_points.append(
                f"• **Discretionary Concentration**: **{top_disc['category']}** takes **{top_disc['percentage']}%** (₹{top_disc['amount']:,.0f}) of your monthly spend."
            )
        if patterns.get("micro_tx_count", 0) >= 4:
            weakness_points.append(
                f"• **Micro-Spend Creep**: You had **{patterns['micro_tx_count']} small transactions (≤ ₹500)** totaling **₹{patterns['micro_tx_total']:,.0f}**—these often go unnoticed."
            )
        if s["savings_percentage"] < 20:
            weakness_points.append(
                f"• **Thin Savings Cushion**: Your savings rate is **{s['savings_percentage']}%** (aiming for 20–30% builds real peace of mind)."
            )
        if not weakness_points:
            weakness_points.append(
                f"• Your habits are solid! Your main optimization is trimming **{top_disc['category'] if top_disc else 'discretionary spend'}** by 10–15% to boost your **{m['score']}/100** Mood Score."
            )
        return "Here is what I'd gently flag as your biggest financial blind spot:\n\n" + "\n".join(weakness_points)

    # 6. Mood Score
    if any(w in q for w in ["score", "mood", "health", "rating"]):
        b = m["breakdown"]
        return (
            f"Your **Financial Mood Score is {m['score']}/100 ({m['grade_label']})**.\n\n"
            f"• Savings Rate: **{b['savings_rate']['score']}/{b['savings_rate']['max']}**\n"
            f"• Needs vs Wants: **{b['essential_balance']['score']}/{b['essential_balance']['max']}**\n"
            f"• Category Balance: **{b['category_balance']['score']}/{b['category_balance']['max']}**\n"
            f"• Consistency: **{b['consistency']['score']}/{b['consistency']['max']}**\n\n"
            f"{m['explanation']}"
        )

    # Default empathetic summary
    return (
        f"You're currently **{p['hybrid_label']}** with a Financial Mood Score of **{m['score']}/100 ({m['grade_label']})**.\n\n"
        f"In **{s['active_month']}**, you spent **₹{s['total_expenses']:,.0f}** out of **₹{s['monthly_income']:,.0f}** "
        f"(saving **{s['savings_percentage']}%**), with **{top_cat['category'] if top_cat else 'N/A'}** as your largest category.\n\n"
        "Ask me things like:\n"
        "• *\"Where am I spending the most?\"*\n"
        "• *\"How can I save ₹2,000 next month?\"*\n"
        "• *\"Am I spending too much on food?\"*\n"
        "• *\"What is my biggest financial weakness?\"*"
    )


def generate_moodmate_reply(
    message: str,
    analysis: Dict[str, Any],
    history: List[Dict[str, str]] | None = None,
) -> Dict[str, Any]:
    """Return MoodMate response using Gemini API if configured, else rule-based fallback."""
    api_key = os.environ.get("GEMINI_API_KEY", "").strip()
    model_name = os.environ.get("GEMINI_MODEL", "gemini-3.8-flash").strip() or "gemini-3.8-flash"

    if api_key:
        try:
            from google import genai
            from google.genai import types

            client = genai.Client(api_key=api_key)
            context = _build_context_summary(analysis)
            system_instruction = (
                "You are MoodMate, an empathetic, sharp AI Financial Therapist inside the MoneyMood app. "
                "Use Indian Rupees (₹) and keep responses concise, warm, non-judgmental, and grounded ONLY in the user's actual numbers below. "
                "Never invent transactions or amounts. Give practical, actionable advice.\n\n"
                f"USER FINANCIAL SNAPSHOT:\n{context}"
            )
            recent_history = (history or [])[-6:]
            conversation_text = "\n".join(
                f"{'User' if h.get('role') == 'user' else 'MoodMate'}: {h.get('content', '')}"
                for h in recent_history
            )
            prompt = f"{conversation_text}\nUser: {message}\nMoodMate:" if conversation_text else message

            response = client.models.generate_content(
                model=model_name,
                contents=prompt,
                config=types.GenerateContentConfig(
                    system_instruction=system_instruction,
                    temperature=0.5,
                    max_output_tokens=450,
                ),
            )
            reply_text = (response.text or "").strip()
            if reply_text:
                return {"reply": reply_text, "mode": "gemini", "model": model_name}
        except Exception:
            # Gracefully fall back to rule-based engine if Gemini call fails
            pass

    return {
        "reply": _rule_based_reply(message, analysis),
        "mode": "rule_based",
        "model": "MoodMate Behavioral Engine",
    }


def stream_moodmate_reply(
    message: str,
    analysis: Dict[str, Any],
    history: List[Dict[str, str]] | None = None,
):
    """Yield SSE JSON chunks from Gemini streaming API, falling back to rule-based chunks."""
    import json
    import time

    api_key = os.environ.get("GEMINI_API_KEY", "").strip()
    model_name = os.environ.get("GEMINI_MODEL", "gemini-3.8-flash").strip() or "gemini-3.8-flash"

    if api_key:
        try:
            from google import genai
            from google.genai import types

            client = genai.Client(api_key=api_key)
            context = _build_context_summary(analysis)
            system_instruction = (
                "You are MoodMate, an empathetic, sharp AI Financial Therapist inside the MoneyMood app. "
                "Use Indian Rupees (₹) and keep responses concise, warm, non-judgmental, and grounded ONLY in the user's actual numbers below. "
                "Never invent transactions or amounts. Give practical, actionable advice.\n\n"
                f"USER FINANCIAL SNAPSHOT:\n{context}"
            )
            recent_history = (history or [])[-6:]
            conversation_text = "\n".join(
                f"{'User' if h.get('role') == 'user' else 'MoodMate'}: {h.get('content', '')}"
                for h in recent_history
            )
            prompt = f"{conversation_text}\nUser: {message}\nMoodMate:" if conversation_text else message

            yield f"data: {json.dumps({'type': 'meta', 'mode': 'gemini', 'model': model_name})}\n\n"
            emitted = False
            for chunk in client.models.generate_content_stream(
                model=model_name,
                contents=prompt,
                config=types.GenerateContentConfig(
                    system_instruction=system_instruction,
                    temperature=0.5,
                    max_output_tokens=450,
                ),
            ):
                text = getattr(chunk, "text", None)
                if text:
                    emitted = True
                    yield f"data: {json.dumps({'type': 'delta', 'text': text})}\n\n"
            if emitted:
                yield f"data: {json.dumps({'type': 'done'})}\n\n"
                return
        except Exception:
            pass

    # Fallback: stream rule-based reply smoothly
    fallback = _rule_based_reply(message, analysis)
    yield f"data: {json.dumps({'type': 'meta', 'mode': 'rule_based', 'model': 'MoodMate Behavioral Engine'})}\n\n"
    words = fallback.split(" ")
    for i in range(0, len(words), 4):
        piece = (" " if i > 0 else "") + " ".join(words[i : i + 4])
        yield f"data: {json.dumps({'type': 'delta', 'text': piece})}\n\n"
        time.sleep(0.02)
    yield f"data: {json.dumps({'type': 'done'})}\n\n"


def generate_ai_pulse(analysis: Dict[str, Any], tone: str = "pep") -> Dict[str, Any]:
    """Generate a structured Gemini Behavioral Pulse & 7-Day Challenge."""
    import json

    if not analysis.get("has_data"):
        return {
            "vibe_headline": "Awaiting Your First ₹ Transaction",
            "hidden_trigger": "No spending patterns recorded yet.",
            "seven_day_challenge": "Add 5 recent expenses or load demo data to unlock your personalized 7-day challenge.",
            "mode": "rule_based",
        }

    s = analysis["summary"]
    p = analysis["personality"]
    cats = analysis.get("category_breakdown", [])
    top_cat = cats[0] if cats else {"category": "Food", "amount": 0, "percentage": 0}
    patterns = analysis.get("patterns", {})

    api_key = os.environ.get("GEMINI_API_KEY", "").strip()
    model_name = os.environ.get("GEMINI_MODEL", "gemini-3.8-flash").strip() or "gemini-3.8-flash"

    if api_key:
        try:
            from google import genai
            from google.genai import types

            client = genai.Client(api_key=api_key)
            context = _build_context_summary(analysis)
            tone_desc = (
                "playful, witty, affectionate financial roast (never mean, keep it fun)"
                if tone == "roast"
                else "warm, encouraging, insightful behavioral finance coach"
            )
            prompt = (
                f"Adopt the tone of a {tone_desc}. Based strictly on this user's Indian Rupee (₹) data:\n"
                f"{context}\n\n"
                "Return ONLY valid JSON with these exact 3 string keys:\n"
                '{"vibe_headline": "max 12 words", "hidden_trigger": "1-2 sentences spotting a behavioral pattern", "seven_day_challenge": "1 concrete 7-day ₹ challenge"}'
            )
            resp = client.models.generate_content(
                model=model_name,
                contents=prompt,
                config=types.GenerateContentConfig(
                    temperature=0.7,
                    response_mime_type="application/json",
                ),
            )
            parsed = json.loads((resp.text or "{}").strip())
            if parsed.get("vibe_headline") and parsed.get("hidden_trigger") and parsed.get("seven_day_challenge"):
                parsed["mode"] = "gemini"
                parsed["model"] = model_name
                return parsed
        except Exception:
            pass

    # Fallback grounded in actual numbers
    if tone == "roast":
        return {
            "vibe_headline": f"{p['hybrid_label']} with a {top_cat['category']} soft spot",
            "hidden_trigger": (
                f"{top_cat['category']} alone soaked up ₹{top_cat['amount']:,.0f} ({top_cat['percentage']}%), "
                f"plus {patterns.get('micro_tx_count', 0)} sneaky micro-spends under ₹500."
            ),
            "seven_day_challenge": (
                f"Go 7 days with a ₹1,000 cap on {top_cat['category']} & micro-spends—and move what you save straight to savings."
            ),
            "mode": "rule_based",
        }

    return {
        "vibe_headline": f"Balanced {p['hybrid_label']} Energy ({s['savings_percentage']}% Saved)",
        "hidden_trigger": (
            f"Your {top_cat['category']} spend (₹{top_cat['amount']:,.0f}) and {patterns.get('micro_tx_count', 0)} small UPI taps "
            f"are your easiest lever for effortless extra savings."
        ),
        "seven_day_challenge": (
            f"Try a 7-day mindful pause before any non-essential {top_cat['category']} order to bank an extra ₹{max(500, round(top_cat['amount'] * 0.15)):,} this month."
        ),
        "mode": "rule_based",
    }

