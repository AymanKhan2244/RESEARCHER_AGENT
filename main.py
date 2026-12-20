from typing import Optional, Literal
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from workflow import graph
from dotenv import load_dotenv
import database
import re

load_dotenv()
#app is the 
app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class Query(BaseModel):
    message: str
    chat_id: str
    analysis_mode: Literal["deep_research", "market_trends", "ai_news"] = "deep_research"
    depth: Literal["concise", "standard", "deep"] = "standard"
    point_count: int = Field(default=5, ge=3, le=7)
    time_range: Literal["day", "week", "month", "year", "all"] = "all"
    include_images: bool = True
    focus_area: Optional[str] = None

class RenameChat(BaseModel):
    title: str

@app.get("/chats")
def get_chats():
    return database.get_all_chats()

@app.post("/chats")
def create_chat():
    return database.create_chat()

@app.get("/chats/{chat_id}")
def get_chat(chat_id: str):
    return database.get_chat(chat_id)

@app.put("/chats/{chat_id}")
def rename_chat_endpoint(chat_id: str, rename: RenameChat):
    success = database.rename_chat(chat_id, rename.title)
    return {"success": success}

@app.delete("/chats/{chat_id}")
def delete_chat_endpoint(chat_id: str):
    success = database.delete_chat(chat_id)
    return {"success": success}


@app.post("/chat")
def chat(query: Query):
    database.add_message(query.chat_id, "user", query.message)

    response = graph.invoke({
        "query": query.message,
        "messages": query.message,
        "analysis_mode": query.analysis_mode,
        "depth": query.depth,
        "point_count": query.point_count,
        "time_range": query.time_range,
        "include_images": query.include_images,
        "focus_area": query.focus_area or "",
    })

    # The guardrail node sets state["response"] when it blocks a query;
    # otherwise the pipeline flows through llm -> tools -> final_llm.
    is_guardrail = bool(response.get("response"))

    if is_guardrail:
        final_message = response["response"]
    else:
        try:
            final_message = response["messages"][-1].content
        except Exception:
            final_message = str(response)

    final_message = re.sub(r'<think>.*?</think>', '', final_message, flags=re.DOTALL).strip()

    database.add_message(query.chat_id, "assistant", final_message)

    return {
        "response": final_message,
        "is_guardrail": is_guardrail,
        "analysis_mode": query.analysis_mode,
    }