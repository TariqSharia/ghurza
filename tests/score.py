"""Asks the live page every question in questions.json and counts the right answers.

Right means: the right kind of answer, in the right language, and with at least one of the expected facts.
Run it from GitHub: Actions > Score > Run workflow. It uses part of the free AI limit of the day.
"""

import json
import pathlib
import sys
import time
import urllib.error
import urllib.request

ADDRESS = sys.argv[1].rstrip("/") + "/api/ask"
QUESTIONS = json.loads(pathlib.Path(__file__).with_name("questions.json").read_text())


def ask(question: str) -> dict:
    data = json.dumps({"question": question}).encode()
    for _ in range(3):
        request = urllib.request.Request(ADDRESS, data, {"Content-Type": "application/json", "User-Agent": "Mozilla/5.0 (compatible)"})
        try:
            with urllib.request.urlopen(request, timeout=40) as response:
                return json.load(response)
        except urllib.error.HTTPError as error:
            if error.code not in (429, 503):
                raise
            time.sleep(20)
    return {"kind": "no answer"}


right = 0
for item in QUESTIONS:
    started = time.monotonic()
    out = ask(item["q"])
    seconds = time.monotonic() - started
    got = {p["id"] for p in out.get("proof", [])}
    arabic = any("\u0600" <= c <= "\u06ff" for c in item["q"])
    ok = (
        out["kind"] in [item["kind"], *item.get("or", [])]
        and (out["kind"] != "answer" or bool(got & set(item.get("any", []))))
        and out.get("lang") == ("ar" if arabic else "en")
    )
    right += ok
    print(f"{'ok   ' if ok else 'WRONG'} {seconds:4.1f}s  {item['q']}\n        {out['kind']}: {out.get('answer', '')} {sorted(got)}", flush=True)
    time.sleep(6)  # stay under the limit for one visitor

print(f"\n{right} of {len(QUESTIONS)} right")
sys.exit(right < 0.9 * len(QUESTIONS))
