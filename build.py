"""Puts each page into one file: HTML, styles and code together.

Why: with separate files a browser can mix an old file with a new one after an update, and the page breaks.
One file is always one version. Run `python build.py` after a change in web/. A test checks that it was done.
"""

import base64
import hashlib
import pathlib
import re

ROOT = pathlib.Path(__file__).parent
WEB, PUBLIC = ROOT / "web", ROOT / "public"
PAGES = {"index.html": ["naqsh.js", "cloth.js", "questions.js", "app.js"], "facts.html": ["facts.js"]}


def script(names: list[str]) -> str:
    code = "\n".join((WEB / name).read_text() for name in names)
    code = re.sub(r"^import .*\n", "", code, flags=re.M)
    return re.sub(r"^export ", "", code, flags=re.M)


def fingerprint(text: str) -> str:
    return "'sha256-" + base64.b64encode(hashlib.sha256(text.encode()).digest()).decode() + "'"


def build() -> dict[str, str]:
    style = "\n" + (WEB / "style.css").read_text()
    files, scripts = {}, []
    for page, names in PAGES.items():
        code = "\n" + script(names)
        assert "</script" not in code
        html = (WEB / page).read_text()
        html = html.replace('<link rel="stylesheet" href="/style.css">', f"<style>{style}</style>")
        html, found = re.subn(r'<script type="module" src="[^"]+"></script>', lambda _: f'<script type="module">{code}</script>', html)
        assert found == 1 and "<style>" in html
        files[page] = html
        scripts.append(fingerprint(code))
    # Only these exact scripts and styles may run on the page.
    files["_headers"] = f"""/*
  Content-Security-Policy: default-src 'none'; script-src {' '.join(scripts)}; style-src {fingerprint(style)}; font-src 'self'; img-src 'self'; connect-src 'self'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin

/fonts/*
  Cache-Control: public, max-age=31536000, immutable
"""
    return files


if __name__ == "__main__":
    for name, text in build().items():
        (PUBLIC / name).write_text(text)
        print(name, len(text))
