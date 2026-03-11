from fastapi import FastAPI
from pydantic import BaseModel
import requests

app = FastAPI()

# -----------------------------
# Configuration
# -----------------------------
# 1. Ensure this exactly matches the name in 'ollama list'
MODEL_NAME = "phi3:latest" 

# 2. Try using 127.0.0.1 instead of localhost to avoid IPv6 resolution delays
BASE_URL = "http://127.0.0.1:11434"
OLLAMA_GENERATE_URL = f"{BASE_URL}/api/generate"

TRIGGERS = ["error", "exception", "bug", "stack trace", "failed", "not working", "build failed"]

class ChatMessage(BaseModel):
    message: str

def should_trigger(message: str):
    return any(word in message.lower() for word in TRIGGERS)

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

def ask_ollama(message, github_issue):
    github_context = f"GitHub help: {github_issue}" if github_issue else ""
    prompt = f"React Error: {message}\n{github_context}\nFix in 2 short sentences:"

    payload = {
        "model": MODEL_NAME,
        "prompt": prompt,
        "stream": False,
        "options": {"num_predict": 50, "temperature": 0.4,"num_thread": 4}
    }

    try:
        # We use a POST request to the native generate endpoint
        response = requests.post(OLLAMA_GENERATE_URL, json=payload, timeout=120)
        
        if response.status_code == 404:
            return f"❌ Model '{MODEL_NAME}' not found. Run 'ollama pull {MODEL_NAME}' in your terminal."
        
        response.raise_for_status()
        return response.json().get("response", "").strip()

    except requests.exceptions.ConnectionError:
        return "❌ Ollama is not running. Start it with 'ollama serve'."
    except Exception as e:
        return f"❌ Error: {str(e)}"

@app.post("/silent-ai")
def silent_ai(data: ChatMessage):
    print(f"📩 Received: {data.message}")
    if not should_trigger(data.message):
        return {"reply": None}

    issue_link = search_github_issue(data.message)
    suggestion = ask_ollama(data.message, issue_link)
    
    print(f"🤖 AI: {suggestion}")
    return {"reply": suggestion}