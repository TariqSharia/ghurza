import json

from fastapi.testclient import TestClient

import main


class Env:
    def __init__(self, reply=None, success=True, error=None):
        self.asked, self.reply, self.success, self.error = [], reply, success, error
        self.AI = self.VISITOR_LIMIT = self

    async def limit(self, options):
        return {"success": self.success}

    async def run(self, model, options):
        self.asked.append(options)
        if self.error:
            raise self.error
        return {"choices": [{"message": {"content": json.dumps(self.reply)}}]}


def post(env, **body):
    async def app(scope, receive, send):
        scope["env"] = env
        await main.app(scope, receive, send)

    return TestClient(app).post("/api/ask", json=body)


def test_question_and_answer():
    env = Env({"kind": "answer", "answer": "Yes, he leads junior developers.", "facts": ["ets-5"]})
    out = post(env, question="Has he led developers?", earlier=["Where does he work?"]).json()
    assert out["kind"] == "answer" and out["proof"][0]["id"] == "ets-5"
    assert "Where does he work?" in env.asked[0]["messages"][1]["content"]


def test_private_question_never_reaches_the_model():
    env = Env()
    assert post(env, question="ما الراتب المتوقع؟").json()["kind"] == "private"
    assert env.asked == []


def test_too_many_questions():
    assert post(Env(success=False), question="Hi there").status_code == 429


def test_the_free_limit_is_reached():
    r = post(Env(error=RuntimeError("3036: daily free allocation")), question="What does he do?")
    assert r.status_code == 503 and r.json()["kind"] == "resting"


def test_bad_input_is_refused():
    assert post(Env(), question="").status_code == 422
    assert post(Env(), question="x" * 501).status_code == 422
    assert post(Env(), question="hi", earlier=["a"] * 11).status_code == 422


def test_plain_facts():
    assert len(TestClient(main.app).get("/api/facts").json()["facts"]) == 33
