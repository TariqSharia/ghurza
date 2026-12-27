"""The web part of Ghurza: one address that answers questions, one that lists all facts."""

import asyncio

from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse
from pydantic import BaseModel, Field
from workers import asgi

from facts import FACTS, UPDATED
from ghurza import MAX_QUESTION, checked, cv, fixed, greeting, language, messages, private_question, proof, read_reply, wants_cv

MODELS = {"en": "@cf/zai-org/glm-4.7-flash", "ar": "@cf/google/gemma-4-26b-a4b-it"}
BACKUP = MODELS["en"]
AGAIN = (0, 3.5, 7)  # seconds: most answers take about one, a few take ten or more, so ask again
PATIENCE = 20

app = FastAPI(docs_url=None, redoc_url=None, openapi_url=None)
Default = asgi.entrypoint(app)


def allowed(result) -> bool:
    return result["success"] if isinstance(result, dict) else result.success


async def ask_model(env, model: str, chat: list[dict]):
    options = {"messages": chat, "max_tokens": 600, "temperature": 0, "chat_template_kwargs": {"enable_thinking": False}}
    return read_reply(await env.AI.run(model, options))


async def first_reply(env, lang: str, chat: list[dict]):
    """Ask once. If that is slow or fails, ask again and take the reply that comes first."""
    loop = asyncio.get_running_loop()
    started, asked, error, tries = loop.time(), 0, None, set()
    while loop.time() - started < PATIENCE:
        due = started + AGAIN[asked] if asked < len(AGAIN) else started + PATIENCE
        if asked < len(AGAIN) and (loop.time() >= due or not tries):
            tries.add(asyncio.ensure_future(ask_model(env, BACKUP if asked else MODELS[lang], chat)))
            asked += 1
            continue
        if not tries:
            break
        done, tries = await asyncio.wait(tries, timeout=max(0, due - loop.time()), return_when=asyncio.FIRST_COMPLETED)
        for task in done:
            if task.exception() is None and task.result():
                for other in tries:
                    other.cancel()
                return task.result()
            error = task.exception() or error
    for task in tries:
        task.cancel()
    raise error or TimeoutError("no usable reply")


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
    if greeting(question):
        return fixed("hello", lang)
    if wants_cv(question):
        return cv(lang)
    try:
        reply = await first_reply(env, lang, messages(question, body.earlier))
    except Exception as error:  # the daily free limit, a busy model or no answer in time: the page shows the plain facts
        print("model:", type(error).__name__, str(error)[:200])  # never the question
        return JSONResponse({"kind": "resting", "lang": lang}, status_code=503)
    return checked(reply, lang)


@app.get("/api/facts")
async def facts():
    return {"updated": UPDATED, "facts": proof([fact_id for fact_id, _, _ in FACTS])}
