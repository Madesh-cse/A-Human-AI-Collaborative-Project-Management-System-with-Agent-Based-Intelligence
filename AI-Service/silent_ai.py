from fastapi import FastAPI
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
import requests
import asyncio
from typing import TypedDict, Optional

# LangChain imports
from langchain_community.llms import Ollama
from langchain_core.prompts import PromptTemplate
from langchain_core.messages import HumanMessage, AIMessage
from langchain_core.output_parsers import StrOutputParser

# LangGraph imports
from langgraph.graph import StateGraph, END

app = FastAPI()

# -----------------------------
# CONFIG
# -----------------------------

MODEL_NAME = "phi3:latest"
MAX_CODE_LENGTH = 1500
MAX_HISTORY = 4

# -----------------------------
# LANGCHAIN SETUP
# -----------------------------

llm = Ollama(
    model=MODEL_NAME,
    temperature=0.1,
    num_predict=150,
    timeout=120,
)

debug_prompt = PromptTemplate(
    input_variables=[
        "history",
        "message",
        "component",
        "problem",
        "code",
        "github",
        "stackoverflow"
    ],
    template="""You are a senior software engineer. Be concise.

History: {history}
Error: {message}
Component: {component}
Problem: {problem}
Code snippet: {code}
GitHub: {github}
StackOverflow: {stackoverflow}

In 2-3 sentences: what caused the bug and how to fix it?"""
)

debug_chain = debug_prompt | llm | StrOutputParser()

# Manual memory
chat_history = []

# -----------------------------
# TRIGGER WORDS
# -----------------------------

TRIGGERS = [
    "error", "exception", "bug", "stack trace", "failed",
    "not working", "build failed", "warning",
    "crash", "runtime error", "issue", "problem",
    "compile error", "module not found",
    "cannot read property", "undefined",
    "type error", "mongodb error",
    "duplicate key", "internal server error"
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
# LANGGRAPH STATE
# — defines all data flowing
#   through the graph nodes
# -----------------------------

class DebugState(TypedDict):
    # Inputs
    message: str
    component: Optional[str]
    problem: Optional[str]
    repoOwner: Optional[str]
    repoName: Optional[str]
    githubToken: Optional[str]

    # Collected data (filled by nodes)
    triggered: bool
    github_issue: Optional[str]
    stackoverflow: Optional[dict]
    component_file: Optional[str]
    component_code: Optional[str]
    history_str: str
    reply: Optional[str]

# -----------------------------
# LANGGRAPH NODES
# Each node = one step in the pipeline
# -----------------------------

# Node 1 — Check if message has a trigger word
def node_check_trigger(state: DebugState) -> DebugState:
    triggered = any(word in state["message"].lower() for word in TRIGGERS)
    return {**state, "triggered": triggered}


# Node 2 — Search GitHub + StackOverflow in parallel (conceptually)
def node_search_external(state: DebugState) -> DebugState:
    if not state["triggered"]:
        return {**state, "github_issue": None, "stackoverflow": None}

    # GitHub search
    github_issue = None
    try:
        short_error = " ".join(state["message"].split()[:6])
        url = f"https://api.github.com/search/issues?q={short_error}&per_page=1"
        res = requests.get(url, headers={"User-Agent": "silent-ai"}, timeout=4)
        data = res.json()
        if data.get("items"):
            github_issue = data["items"][0]["html_url"]
    except Exception:
        pass

    # StackOverflow search
    stackoverflow = None
    try:
        short_query = " ".join(state["message"].split()[:8])
        res = requests.get(
            "https://api.stackexchange.com/2.3/search/advanced",
            params={
                "order": "desc",
                "sort": "relevance",
                "q": short_query,
                "site": "stackoverflow",
                "accepted": "True",
                "pagesize": 1
            },
            timeout=4
        )
        data = res.json()
        if data.get("items"):
            q = data["items"][0]
            stackoverflow = {"title": q["title"], "link": q["link"]}
    except Exception:
        pass

    return {**state, "github_issue": github_issue, "stackoverflow": stackoverflow}


# Node 3 — Find component file + fetch its code from GitHub repo
def node_fetch_code(state: DebugState) -> DebugState:
    if not state["triggered"]:
        return {**state, "component_file": None, "component_code": None}

    owner = state.get("repoOwner")
    repo = state.get("repoName")
    component = state.get("component")
    token = state.get("githubToken")

    component_file = None
    component_code = None

    if owner and repo and component:
        try:
            url = f"https://api.github.com/repos/{owner}/{repo}/git/trees/HEAD?recursive=1"
            headers = {
                "Authorization": f"Bearer {token}",
                "Accept": "application/vnd.github+json"
            }
            res = requests.get(url, headers=headers, timeout=8)
            data = res.json()
            for file in data.get("tree", []):
                path = file.get("path", "").lower()
                if component.lower() in path and path.endswith((".tsx", ".jsx", ".js", ".ts")):
                    component_file = file["path"]
                    folder_path = "/".join(component_file.split("/")[:-1]) or "root"
                    print(f"📁 Found '{component}' at folder: {folder_path}")
                    print(f"📄 Full file path: {component_file}")
                    break
        except Exception:
            pass

    if component_file:
        try:
            url = f"https://api.github.com/repos/{owner}/{repo}/contents/{component_file}"
            headers = {
                "Authorization": f"Bearer {token}",
                "Accept": "application/vnd.github.raw"
            }
            res = requests.get(url, headers=headers, timeout=8)
            if res.status_code == 200:
                component_code = res.text[:MAX_CODE_LENGTH]
        except Exception:
            pass

    return {**state, "component_file": component_file, "component_code": component_code}


# Node 4 — Build history string from chat memory
def node_build_history(state: DebugState) -> DebugState:
    if not state["triggered"]:
        return {**state, "history_str": "None"}

    recent = chat_history[-MAX_HISTORY:]
    history_str = "\n".join(
        f"{'User' if isinstance(m, HumanMessage) else 'AI'}: {m.content}"
        for m in recent
    ) or "None"

    return {**state, "history_str": history_str}


# Node 5 — Call LLM via LangChain LCEL chain
def node_call_llm(state: DebugState) -> DebugState:
    if not state["triggered"]:
        return {**state, "reply": None}

    stackoverflow = state.get("stackoverflow")

    try:
        result = debug_chain.invoke({
            "history": state["history_str"],
            "message": state["message"],
            "component": state.get("component") or "N/A",
            "problem": state.get("problem") or "N/A",
            "code": state.get("component_code") or "N/A",
            "github": state.get("github_issue") or "N/A",
            "stackoverflow": (
                f"{stackoverflow['title']} — {stackoverflow['link']}"
                if stackoverflow else "N/A"
            )
        })

        # Save to memory
        chat_history.append(HumanMessage(content=state["message"]))
        chat_history.append(AIMessage(content=result))

        return {**state, "reply": result.strip()}

    except Exception as e:
        return {**state, "reply": f"❌ LangChain Error: {str(e)}"}


# -----------------------------
# LANGGRAPH — build the graph
# -----------------------------

def build_graph():
    graph = StateGraph(DebugState)

    # Register all nodes
    graph.add_node("check_trigger",    node_check_trigger)
    graph.add_node("search_external",  node_search_external)
    graph.add_node("fetch_code",       node_fetch_code)
    graph.add_node("build_history",    node_build_history)
    graph.add_node("call_llm",         node_call_llm)

    # Define edges (execution order)
    graph.set_entry_point("check_trigger")
    graph.add_edge("check_trigger",   "search_external")
    graph.add_edge("search_external", "fetch_code")
    graph.add_edge("fetch_code",      "build_history")
    graph.add_edge("build_history",   "call_llm")
    graph.add_edge("call_llm",        END)

    return graph.compile()


# Compile once at startup
debug_graph = build_graph()

# -----------------------------
# STANDARD ENDPOINT
# -----------------------------

@app.post("/silent-ai")
def silent_ai(data: ChatMessage):
    print("\n📩 Message:", data.message)

    # Run the full LangGraph pipeline
    result = debug_graph.invoke({
        "message":     data.message,
        "component":   data.component,
        "problem":     data.problem,
        "repoOwner":   data.repoOwner,
        "repoName":    data.repoName,
        "githubToken": data.githubToken,

        # Defaults for state fields filled by nodes
        "triggered":        False,
        "github_issue":     None,
        "stackoverflow":    None,
        "component_file":   None,
        "component_code":   None,
        "history_str":      "None",
        "reply":            None,
    })

    return {
        "reply":        result["reply"],
        "file":         result["component_file"],
        "github":       result["github_issue"],
        "stackoverflow": result["stackoverflow"],
    }

# -----------------------------
# STREAMING ENDPOINT
# -----------------------------

@app.post("/silent-ai")
async def silent_ai_stream(data: ChatMessage):

    # Run graph in a thread (it's sync) to not block event loop
    loop = asyncio.get_event_loop()
    result = await loop.run_in_executor(None, lambda: debug_graph.invoke({
        "message":     data.message,
        "component":   data.component,
        "problem":     data.problem,
        "repoOwner":   data.repoOwner,
        "repoName":    data.repoName,
        "githubToken": data.githubToken,
        "triggered":        False,
        "github_issue":     None,
        "stackoverflow":    None,
        "component_file":   None,
        "component_code":   None,
        "history_str":      "None",
        "reply":            None,
    }))

    if not result["reply"]:
        return {"reply": None}

    # Stream the final reply word by word
    async def token_generator():
        for word in result["reply"].split(" "):
            yield word + " "
            await asyncio.sleep(0.03)

    return StreamingResponse(token_generator(), media_type="text/plain")