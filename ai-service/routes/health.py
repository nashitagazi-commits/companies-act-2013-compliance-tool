from flask import Blueprint, jsonify
import time
import os

health_bp = Blueprint("health", __name__)

START_TIME = time.time()

@health_bp.route("/health", methods=["GET"])
def health():
    uptime_seconds = int(time.time() - START_TIME)
    return jsonify({
        "status": "ok",
        "model": "llama-3.3-70b-versatile",
        "uptime_seconds": uptime_seconds,
        "groq_key_set": bool(os.getenv("GROQ_API_KEY")),
        "service": "Companies Act 2013 AI Service"
    }), 200