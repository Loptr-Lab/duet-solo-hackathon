#!/usr/bin/env python3
"""Build the former local-play URL as a compatibility route to the main game."""
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / "site" / "play" / "index.html"

OUTPUT.parent.mkdir(parents=True, exist_ok=True)
OUTPUT.write_text(
    """<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta http-equiv="refresh" content="0;url=/?play=local">
  <title>DUET · Local play</title>
</head>
<body>
  <main>
    <h1>DUET local play</h1>
    <p>Classic, Fog Mode, keyboard navigation and spoken feedback are part of the same game.</p>
    <p><a href="/?play=local">Continue to DUET local play</a></p>
  </main>
  <script>window.location.replace('/?play=local');</script>
</body>
</html>
""",
    encoding="utf-8",
)
print(f"Built integrated-game compatibility route: {OUTPUT}")
