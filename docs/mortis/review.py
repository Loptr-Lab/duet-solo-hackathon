"""Build local, script-free store captures with only the proposed injection enabled."""
from pathlib import Path
import re
import subprocess

here = Path(__file__).resolve().parent
out = here.parents[1] / "_site"
assert (out / "break/duet-classic-0.1.pdf").exists(), "Run npm run build:pages first"
for path in ("shop", "shop/veiled-dominion", "shop/p/the-rojo-ledger"):
    html = subprocess.check_output(["curl", "-fsSL", "https://www.daddyslittlemortis.com/" + path]).decode()
    html = re.sub(r"<script\b.*?</script>", "", html, flags=re.S | re.I)
    html = html.replace('href="//', 'href="https://').replace('src="//', 'src="https://')
    block = (here / "footer.html").read_text().replace("https://duet.loptrlab.com/", "/")
    target = out / path / "index.html"
    target.parent.mkdir(exist_ok=True, parents=True)
    target.write_text(html.replace("</body>", block + "</body>"))
(out / "rehearsal.html").write_bytes((here / "rehearsal.html").read_bytes())
