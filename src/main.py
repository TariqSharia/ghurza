"""Step zero: does FastAPI run well on the free plan? A temporary test app."""

import json

from fastapi import FastAPI, Request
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


@app.get("/api/model")
async def model(request: Request):
    """One small call to Workers AI. The question is fixed, so nobody can send their own."""
    env = request.scope["env"]
    result = await env.AI.run(
        "@cf/zai-org/glm-4.7-flash",
        {
            "messages": [
                {"role": "system", "content": "Facts: " + json.dumps(FACTS)},
                {"role": "user", "content": "Reply with the word ready."},
            ],
            "max_tokens": 20,
            "chat_template_kwargs": {"enable_thinking": False},
        },
    )
    return {"result": result}
