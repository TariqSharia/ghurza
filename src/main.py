"""The web part of Ghurza: one address that answers questions, one that lists all facts."""

import asyncio

from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse
from pydantic import BaseModel, Field
from workers import asgi

from facts import FACTS, UPDATED
from ghurza import MAX_QUESTION, checked, fixed, language, messages, private_question, proof, read_reply

MODEL = "@cf/zai-org/glm-4.7-flash"
PATIENCE = 20  # seconds

app = FastAPI(docs_url=None, redoc_url=None, openapi_url=None)
Default = asgi.entrypoint(app)


def allowed(result) -> bool:
    return result["success"] if isinstance(result, dict) else result.success


class Ask(BaseModel):
    question: str = Field(min_length=1, max_length=MAX_QUESTION)
    earlier: list[str] = Field(default=[], max_length=10)


@app.post("/api/ask")
async def ask(body: Ask, request: Request):
    question = body.question.strip()
    lang = language(question)
    if not question:
        return fixed("hello", lang)
    env = request.scope["env"]
    visitor = request.headers.get("cf-connecting-ip", "unknown")
    if not allowed(await env.VISITOR_LIMIT.limit({"key": visitor})):
        return JSONResponse({"kind": "slow", "lang": lang}, status_code=429)
    if private_question(question):
        return fixed("private", lang)
    try:
        result = await asyncio.wait_for(
            env.AI.run(
                MODEL,
                {
                    "messages": messages(question, body.earlier),
                    "max_tokens": 400,
                    "temperature": 0,
                    "chat_template_kwargs": {"enable_thinking": False},
                },
            ),
            PATIENCE,
        )
    except Exception as error:  # the daily free limit, a busy model or no answer in time: the page shows the plain facts
        print("model:", type(error).__name__, str(error)[:200])  # never the question
        return JSONResponse({"kind": "resting", "lang": lang}, status_code=503)
    return checked(read_reply(result), lang)


@app.get("/api/facts")
async def facts():
    return {"updated": UPDATED, "facts": proof([fact_id for fact_id, _, _ in FACTS])}
