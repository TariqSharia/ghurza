# Ghurza (غرزة)

A bot that answers questions about the work of Tariq Sharia, in English and Arabic. Each answer shows its proof, and a needle stitches a motif for it. When the record holds no proof, the needle leaves holes.

Live: https://ghurza.t-sharia2000.workers.dev

## How it works

1. The page sends the question to `POST /api/ask` (Python, FastAPI, on Cloudflare Workers).
2. Private questions, such as salary or phone number, stop before the model.
3. The model gets the question and all facts from `src/facts.py`. It must name the facts it used.
4. Code checks the reply (`src/ghurza.py`): the facts must exist, and every number and every known tool name in the answer must be in them. If not, the visitor sees only the facts.
5. The page (`web/`, plain JavaScript) shows the answer and its proof, and draws the embroidery on a canvas from small grids.

Conversations are not saved.

`python build.py` puts each page from `web/` into one file in `public/`, so a browser can never mix files of two versions.

## Run the tests

```
pip install fastapi pytest httpx
python -m pytest -q
```

`tests/questions.json` holds 40 questions in English and Arabic. The Score workflow asks them on the live page and counts the right answers.

The font is Readex Pro (SIL Open Font License, see `public/fonts/LICENSE.txt`).

Designed and built by Tariq Sharia with AI-assisted development.
