from fastapi import FastAPI
from pydantic import BaseModel
import requests

app = FastAPI()

# -----------------------------
# CONFIG
# -----------------------------

MODEL_NAME = "phi3:latest"
BASE_URL = "http://127.0.0.1:11434"
OLLAMA_URL = f"{BASE_URL}/api/generate"

# limit code sent to AI (faster)
MAX_CODE_LENGTH = 1500


# -----------------------------
# TRIGGER WORDS
# -----------------------------

TRIGGERS = [
    "error","exception","bug","stack trace","failed",
    "not working","build failed","warning",
    "crash","runtime error","issue","problem",
    "compile error","module not found",
    "cannot read property","undefined",
    "type error","mongodb error",
    "duplicate key","internal server error"
]


# -----------------------------
# REQUEST MODEL
# -----------------------------

class ChatMessage(BaseModel):
    message: str
    component: str | None = None
    problem: str | None = None
    repoOwner: str | None = None
    repoName: str | None = None
    githubToken: str | None = None


# -----------------------------
# TRIGGER DETECTION
# -----------------------------

def should_trigger(message: str):
    return any(word in message.lower() for word in TRIGGERS)


# -----------------------------
# SEARCH STACKOVERFLOW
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

        res = requests.get(url, params=params, timeout=5)
        data = res.json()

        if data.get("items"):
            q = data["items"][0]

            return {
                "title": q["title"],
                "link": q["link"]
            }

    except Exception:
        return None

    return None


# -----------------------------
# SEARCH GITHUB ISSUES
# -----------------------------

def search_github_issue(error):

    try:

        url = f"https://api.github.com/search/issues?q={error}"

        res = requests.get(
            url,
            headers={"User-Agent": "silent-ai"},
            timeout=5
        )

        data = res.json()

        if data.get("items"):
            return data["items"][0]["html_url"]

    except Exception:
        return None

    return None


# -----------------------------
# FIND COMPONENT FILE
# -----------------------------

def find_component_file(owner, repo, component, token):

    if not owner or not repo or not component:
        return None

    try:

        url = f"https://api.github.com/repos/{owner}/{repo}/git/trees/HEAD?recursive=1"

        headers = {
            "Authorization": f"Bearer {token}",
            "Accept": "application/vnd.github+json"
        }

        res = requests.get(url, headers=headers, timeout=10)
        data = res.json()

        for file in data.get("tree", []):

            path = file.get("path", "").lower()

            if component.lower() in path and (
                path.endswith(".tsx")
                or path.endswith(".jsx")
                or path.endswith(".js")
                or path.endswith(".ts")
            ):
                return file["path"]

    except Exception:
        return None

    return None


# -----------------------------
# GET FILE CODE
# -----------------------------

def get_file_code(owner, repo, path, token):

    try:

        url = f"https://api.github.com/repos/{owner}/{repo}/contents/{path}"

        headers = {
            "Authorization": f"Bearer {token}",
            "Accept": "application/vnd.github.raw"
        }

        res = requests.get(url, headers=headers, timeout=10)

        if res.status_code == 200:

            code = res.text

            # limit code for faster AI response
            return code[:MAX_CODE_LENGTH]

    except Exception:
        return None

    return None


# -----------------------------
# ASK OLLAMA
# -----------------------------

def ask_ollama(message, component, problem, component_code, github_issue, stackoverflow):

    github_context = f"\nGitHub Issue: {github_issue}" if github_issue else ""

    stack_context = ""
    if stackoverflow:
        stack_context = f"\nStackOverflow: {stackoverflow['title']} ({stackoverflow['link']})"

    prompt = f"""
You are a senior software engineer helping debug a project.

Error Message:
{message}

Component:
{component}

Detected Problem:
{problem}

Component Code:
{component_code}

{github_context}
{stack_context}

Explain:
1. What caused the bug
2. How to fix it
Give short answers.
"""

    payload = {
        "model": MODEL_NAME,
        "prompt": prompt,
        "stream": False,
        "options": {
            "num_predict": 80,
            "temperature": 0.3
        }
    }

    try:

        res = requests.post(OLLAMA_URL, json=payload, timeout=120)

        res.raise_for_status()

        return res.json().get("response", "").strip()

    except requests.exceptions.ConnectionError:
        return "❌ Ollama is not running. Run: ollama serve"

    except Exception as e:
        return f"❌ Ollama Error: {str(e)}"


# -----------------------------
# API ENDPOINT
# -----------------------------

@app.post("/silent-ai")
def silent_ai(data: ChatMessage):

    print("\n📩 Message:", data.message)
    print("📦 Component:", data.component)
    print("⚠ Problem:", data.problem)

    if not should_trigger(data.message):
        print("⏭ No trigger word detected")
        return {"reply": None}

    # Search resources
    github_issue = search_github_issue(data.message)
    stackoverflow = search_stackoverflow(data.message)

    # Find component file
    component_file = find_component_file(
        data.repoOwner,
        data.repoName,
        data.component,
        data.githubToken
    )

    component_code = None

    if component_file:
        print("📂 Found file:", component_file)

        component_code = get_file_code(
            data.repoOwner,
            data.repoName,
            component_file,
            data.githubToken
        )

    else:
        print("❌ Component file not found")

    # Ask AI
    suggestion = ask_ollama(
        data.message,
        data.component,
        data.problem,
        component_code,
        github_issue,
        stackoverflow
    )

    print("🤖 AI Suggestion:", suggestion)

    return {
        "reply": suggestion,
        "file": component_file,
        "github": github_issue,
        "stackoverflow": stackoverflow
    }