from fastapi import FastAPI
from pydantic import BaseModel
import requests

app = FastAPI()

# -----------------------------
# Configuration
# -----------------------------
MODEL_NAME = "phi3:latest"

BASE_URL = "http://127.0.0.1:11434"
OLLAMA_GENERATE_URL = f"{BASE_URL}/api/generate"

TRIGGERS = [
    "error",
    "exception",
    "bug",
    "stack trace",
    "failed",
    "not working",
    "build failed",
    "warning",

    # runtime issues
    "crash",
    "crashed",
    "server crash",
    "runtime error",
    "unexpected error",

    # debugging phrases
    "issue",
    "problem",
    "something wrong",
    "broken",
    "debug",
    "fix this",
    "need help",

    # compile/build issues
    "compile error",
    "compilation failed",
    "build error",
    "build warning",
    "compile failed",

    # dependency problems
    "cannot find module",
    "module not found",
    "missing dependency",
    "npm error",
    "package error",

    # JavaScript / React errors
    "undefined",
    "null pointer",
    "cannot read property",
    "cannot read properties of undefined",
    "is not a function",
    "is not defined",

    # TypeScript errors
    "type error",
    "typescript error",
    "type mismatch",
    "property does not exist",

    # API / backend errors
    "500 error",
    "internal server error",
    "bad request",
    "api error",
    "request failed",

    # database errors
    "mongodb error",
    "database error",
    "duplicate key",
    "cast to objectid failed",
    "validation error",

    # authentication issues
    "unauthorized",
    "token expired",
    "jwt error",
    "auth failed",

    # socket issues
    "socket error",
    "connection failed",
    "websocket error",

    # frontend warnings
    "react warning",
    "useeffect warning",
    "dependency warning"
]

class ChatMessage(BaseModel):
    message: str


# -----------------------------
# Trigger Detection
# -----------------------------
def should_trigger(message: str):
    return any(word in message.lower() for word in TRIGGERS)


# -----------------------------
# GitHub Issue Search
# -----------------------------
def search_github_issue(error_text):
    try:
        url = f"https://api.github.com/search/issues?q={error_text}"
        response = requests.get(url, headers={'User-Agent': 'python-requests'}, timeout=5)

        data = response.json()

        if "items" in data and len(data["items"]) > 0:
            return data["items"][0]["html_url"]

    except Exception:
        return None

    return None


# -----------------------------
# StackOverflow Search
# -----------------------------
def search_stackoverflow(query):
    try:
        url = "https://api.stackexchange.com/2.3/search/advanced"

        params = {
            "order": "desc",
            "sort": "relevance",
            "q": query,
            "site": "stackoverflow",
            "accepted": "True"
        }

        response = requests.get(url, params=params, timeout=5)
        data = response.json()

        if "items" in data and len(data["items"]) > 0:
            question = data["items"][0]

            return {
                "title": question["title"],
                "link": question["link"]
            }

    except Exception:
        return None

    return None


# -----------------------------
# Ask Ollama AI
# -----------------------------
def ask_ollama(message, github_issue, stackoverflow):

    github_context = f"GitHub help: {github_issue}" if github_issue else ""

    stack_context = ""
    if stackoverflow:
        stack_context = f"StackOverflow: {stackoverflow['title']} ({stackoverflow['link']})"

    prompt = f"""
User error:
{message}

{github_context}
{stack_context}

Explain the fix in 2 short steps.
"""

    payload = {
        "model": MODEL_NAME,
        "prompt": prompt,
        "stream": False,
        "options": {
            "num_predict": 80,
            "temperature": 0.4,
            "num_thread": 4
        }
    }

    try:

        response = requests.post(OLLAMA_GENERATE_URL, json=payload, timeout=120)

        if response.status_code == 404:
            return f"❌ Model '{MODEL_NAME}' not found. Run 'ollama pull {MODEL_NAME}'"

        response.raise_for_status()

        return response.json().get("response", "").strip()

    except requests.exceptions.ConnectionError:
        return "❌ Ollama is not running. Start with 'ollama serve'"
    except Exception as e:
        return f"❌ Error: {str(e)}"


# -----------------------------
# API Endpoint
# -----------------------------
@app.post("/silent-ai")
def silent_ai(data: ChatMessage):

    print(f"📩 Received: {data.message}")

    if not should_trigger(data.message):
        return {"reply": None}

    github_issue = search_github_issue(data.message)

    stackoverflow = search_stackoverflow(data.message)

    suggestion = ask_ollama(data.message, github_issue, stackoverflow)

    print(f"🤖 AI: {suggestion}")

    return {
        "reply": suggestion,
        "github": github_issue,
        "stackoverflow": stackoverflow
    }
# Run with: python -m uvicorn silent_ai:app --reload --port 8001