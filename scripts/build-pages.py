#!/usr/bin/env python3
"""Package the official DUET game at the Pages root and Break under /break/."""
from pathlib import Path
from html.parser import HTMLParser
import shutil
import subprocess
import re
from urllib.parse import unquote, urlsplit

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "_site"
BREAK_BASE = "https://duet.loptrlab.com/break/"


def copy_tree(source: Path, target: Path) -> None:
    target.mkdir(parents=True, exist_ok=True)
    for item in source.iterdir():
        destination = target / item.name
        if item.is_dir():
            shutil.copytree(item, destination, dirs_exist_ok=True)
        else:
            shutil.copy2(item, destination)


def rewrite_break_urls(path: Path) -> None:
    for file in path.rglob("*"):
        if not file.is_file() or file.suffix.lower() not in {".html", ".xml", ".txt", ".js", ".css"}:
            continue
        try:
            source = file.read_text(encoding="utf-8")
        except UnicodeDecodeError:
            continue
        updated = source.replace(
            "https://break.loptrlab.com/duet/",
            "https://duet.loptrlab.com/break/duet/",
        ).replace("https://break.loptrlab.com/", BREAK_BASE)
        if updated != source:
            file.write_text(updated, encoding="utf-8")


class PageReferences(HTMLParser):
    def __init__(self) -> None:
        super().__init__(convert_charrefs=True)
        self.references: list[str] = []
        self.ids: set[str] = set()

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        values = dict(attrs)
        if values.get("id"):
            self.ids.add(values["id"])
        for name in ("href", "src"):
            value = values.get(name)
            if value:
                self.references.append(value)


def verify_local_links() -> None:
    documents: dict[Path, PageReferences] = {}
    for html in OUT.rglob("*.html"):
        parser = PageReferences()
        parser.feed(html.read_text(encoding="utf-8"))
        documents[html] = parser

    errors: list[str] = []
    for html, parser in documents.items():
        for reference in parser.references:
            parsed = urlsplit(reference)
            if parsed.scheme in {"mailto", "tel", "javascript", "data"}:
                continue
            if parsed.netloc and parsed.netloc.lower() != "duet.loptrlab.com":
                continue
            raw_path = unquote(parsed.path)
            target = (OUT / raw_path.lstrip("/")) if raw_path.startswith("/") else (html.parent / raw_path)
            if not raw_path:
                target = html
            if target.is_dir():
                target = target / "index.html"
            if not target.is_file():
                errors.append(f"{html.relative_to(OUT)} → {reference}")
                continue
            if parsed.fragment and target.suffix == ".html":
                target_parser = documents.get(target)
                if target_parser and unquote(parsed.fragment) not in target_parser.ids:
                    errors.append(f"{html.relative_to(OUT)} → missing #{parsed.fragment} in {target.relative_to(OUT)}")
    if errors:
        raise SystemExit("Broken local Pages links:\n" + "\n".join(errors))


def build() -> None:
    if OUT.exists():
        shutil.rmtree(OUT)
    copy_tree(ROOT / "public", OUT)
    subprocess.run(["node", str(ROOT / "scripts/build-threshold-index.cjs"), str(OUT / "weaver" / "threshold")], check=True, cwd=ROOT)

    # Publish the repository social preview as the versioned game-page image.
    # Keeping one checked-in source avoids stale duplicate cards.
    social_preview = ROOT / ".github" / "social-preview.png"
    published_preview = OUT / "images" / "duet-social-preview-2026-11.png"
    if not social_preview.is_file() or not published_preview.parent.is_dir():
        raise SystemExit("The DUET social preview source or publication directory is missing.")
    shutil.copy2(social_preview, published_preview)

    # Project history and review records are published only under /break/.
    game_entry = OUT / "index.html"
    game_html = game_entry.read_text(encoding="utf-8")
    game_html, removed = re.subn(
        r'<main class="page project-info" id="project-info" hidden[^>]*>[\s\S]*?</main>',
        "",
        game_html,
        count=1,
    )
    if removed != 1:
        raise SystemExit("Expected to separate the hidden project-review content from the game entry.")
    # The static build has no account routes. Keep the old URL usable for bookmarks.
    game_html = re.sub(r'<p>\s*<a href="/signin\.html">[^<]+</a>\s*</p>', "", game_html)
    game_html = re.sub(r' <a href="/signin\.html">[^<]+</a>\.', "", game_html)
    game_entry.write_text(game_html, encoding="utf-8")
    (OUT / "signin.html").write_text(
        '<!doctype html>\n<html lang="en" class="duet-game">\n<head>\n'
        '<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n'
        '<title>Account sign-in unavailable | DUET</title>\n'
        '<link rel="stylesheet" href="./style.css">\n</head>\n'
        '<body><main class="page sign-in-page">\n'
        '<h1>Account sign-in is unavailable here</h1>\n'
        '<p>You can play DUET as a guest.</p>\n'
        '<p><a href="/">Return to DUET</a></p>\n'
        '</main></body></html>\n',
        encoding="utf-8",
    )

    break_root = OUT / "break"
    break_root.mkdir(parents=True)
    shutil.copy2(ROOT / "duet-review.html", break_root / "index.html")
    copy_tree(ROOT / "review-site", break_root)
    copy_tree(ROOT / "site", break_root / "duet")
    rewrite_break_urls(break_root)

    # Preserve the existing project-history section as a separate archive page.
    source_game = (ROOT / "public" / "index.html").read_text(encoding="utf-8")
    history_match = re.search(
        r'(<main class="page project-info" id="project-info") hidden([^>]*>[\s\S]*?</main>)',
        source_game,
    )
    if not history_match:
        raise SystemExit("Expected the existing project-history section to preserve under /break/.")
    history_markup = history_match.group(1) + history_match.group(2)
    history_page = break_root / "duet" / "project-info.html"
    history_page.parent.mkdir(parents=True, exist_ok=True)
    history_page.write_text(
        '<!doctype html>\n<html lang="en" class="duet-game duet-project-history">\n<head>\n'
        '<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n'
        '<title>DUET project history and development</title>\n'
        '<meta name="description" content="Explore DUET project history, creative development, experiment records and the context behind the accessible strategy game.">\n'
        '<link rel="stylesheet" href="../../style.css">\n'
        '<link rel="canonical" href="https://duet.loptrlab.com/break/duet/project-info.html">\n'
        '</head>\n<body>\n<a class="skip-link" href="#project-info">Skip to project history</a>\n'
        '<header class="site-header"><nav class="site-nav" aria-label="Project navigation">'
        '<a class="site-brand" href="/">DUET</a><a href="/break/">Break · development and testing</a>'
        '<a href="/break/duet/review.html">Experiment review</a></nav></header>\n'
        '<h1 class="sr-only">DUET project history and development</h1>\n'
        + history_markup
        + '\n</body>\n</html>\n',
        encoding="utf-8",
    )

    # Keep canonical game metadata and its sitemap at the official public root.
    sitemap = OUT / "sitemap.xml"
    if not sitemap.exists() or "https://duet.loptrlab.com/" not in sitemap.read_text(encoding="utf-8"):
        raise SystemExit("The DUET sitemap must identify the official game origin.")
    verify_local_links()


if __name__ == "__main__":
    build()
