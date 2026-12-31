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
  <title>DUET · Free guest play</title>
  <meta name="description" content="Play DUET locally with a friend, no account required. Explore Classic or Fog Mode, with keyboard navigation and optional spoken feedback.">
  <link rel="canonical" href="https://duet.loptrlab.com/">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="DUET · Loptr Lab">
  <meta property="og:title" content="DUET · Free guest play">
  <meta property="og:description" content="Play DUET locally with a friend, no account required. Explore Classic or Fog Mode, with keyboard navigation and optional spoken feedback.">
  <meta property="og:url" content="https://duet.loptrlab.com/break/duet/play/">
  <meta property="og:image" content="https://duet.loptrlab.com/images/duet-social-preview-2026-11.png">
  <meta property="og:image:type" content="image/png">
  <meta property="og:image:width" content="1280">
  <meta property="og:image:height" content="640">
  <meta property="og:image:alt" content="DUET: Lose the King. Keep the Knight. Win Anyway. A crowned queen in obsidian armor stands beside the game title.">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="DUET · Free guest play">
  <meta name="twitter:description" content="Play DUET locally with a friend, no account required. Explore Classic or Fog Mode, with keyboard navigation and optional spoken feedback.">
  <meta name="twitter:image" content="https://duet.loptrlab.com/images/duet-social-preview-2026-11.png">
  <meta name="twitter:image:alt" content="DUET: Lose the King. Keep the Knight. Win Anyway. A crowned queen in obsidian armor stands beside the game title.">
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
