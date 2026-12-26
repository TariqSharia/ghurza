"""Step zero: does FastAPI run well on the free plan? A temporary test app."""

import json

from fastapi import FastAPI
from pydantic import BaseModel
from workers import asgi

app = FastAPI()
Default = asgi.entrypoint(app)

# Placeholder data, about the size of the real facts file.
FACTS = [{"id": f"f-{n}", "text": "A sample sentence about one piece of work. " * 3} for n in range(33)]


class Answer(BaseModel):
    answer: str
    ids: list[str]


@app.get("/api/ping")
async def ping():
    return {"ok": True, "facts": len(FACTS)}


@app.get("/api/check")
async def check():
    """The same work one real question does, without the model."""
    prompt = json.dumps(FACTS)
    reply = Answer.model_validate_json('{"answer": "Yes.", "ids": ["f-1", "f-2"]}')
    known = {fact["id"] for fact in FACTS}
    return {"prompt_chars": len(prompt), "ids_exist": all(i in known for i in reply.ids)}
