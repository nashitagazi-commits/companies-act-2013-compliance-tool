from flask import Blueprint, request, jsonify
from datetime import datetime, timezone
import os
import logging

from services.groq_client import call_groq
from services.sanitizer import sanitize

logger = logging.getLogger(__name__)
recommend_bp = Blueprint("recommend", __name__)

REQUIRED_FIELDS = ["title", "status"]

def _load_prompt():
    prompt_path = os.path.join(os.path.dirname(__file__), "..", "prompts", "recommend_prompt.txt")
    raw = open(prompt_path, "rb").read()
    if raw.startswith(b'\xff\xfe') or raw.startswith(b'\xfe\xff'):
        return raw.decode("utf-16")
    return raw.decode("utf-8")


@recommend_bp.route("/recommend", methods=["POST"])
def recommend():
    data = request.get_json(silent=True)
    if not data:
        return jsonify({"error": "Request body must be JSON"}), 400

    data, err = sanitize(data, required_fields=REQUIRED_FIELDS)
    if err:
        return jsonify({"error": err}), 400

    generated_at = datetime.now(timezone.utc).isoformat()

    prompt = _load_prompt().format(
        title=data.get("title", ""),
        section=data.get("section", ""),
        status=data.get("status", "UNKNOWN"),
        due_date=data.get("due_date", "Not specified"),
        compliance_score=data.get("compliance_score", "Not available"),
        description=data.get("description", "Not provided"),
        generated_at=generated_at,
    )

    messages = [
        {
            "role": "system",
            "content": "You are a Companies Act 2013 compliance expert. Always respond with valid JSON only. No markdown, no extra text."
        },
        {
            "role": "user",
            "content": prompt
        }
    ]

    result = call_groq(messages, temperature=0.5, max_tokens=700)
    if result is None:
        return jsonify({"error": "AI service temporarily unavailable", "is_fallback": True}), 200
    result["generated_at"] = generated_at
    return jsonify(result), 200