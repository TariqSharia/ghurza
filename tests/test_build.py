import pathlib
import sys

ROOT = pathlib.Path(__file__).parent.parent
sys.path.insert(0, str(ROOT))
import build  # noqa: E402


def test_the_pages_are_built_from_the_latest_sources():
    for name, text in build.build().items():
        assert (ROOT / "public" / name).read_text() == text, f"{name} is old: run python build.py"


def test_a_page_loads_no_other_code_or_style():
    for page in build.PAGES:
        html = (ROOT / "public" / page).read_text()
        assert "stylesheet" not in html and "<script src" not in html and "import " not in html.split("<script")[1][:200]
