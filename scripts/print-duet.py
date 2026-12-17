"""Run from repository root with Python Playwright and system Chromium."""
from pathlib import Path
from playwright.sync_api import sync_playwright

kit = Path("review-site/community-host-kit.html").resolve()
with sync_playwright() as engine:
    browser = engine.chromium.launch(executable_path="/usr/bin/chromium")
    page = browser.new_page()
    page.set_content(kit.read_text())
    output = kit.parent / page.locator("#download a").get_attribute("href")
    page.evaluate("""() => {
        document.querySelectorAll('link, main > p:first-child, #download, nav').forEach(el => el.remove());
        // Use PDF 1.4-compatible inline spans for bold labels.
        for (const label of document.querySelectorAll("strong")) {
            const span = document.createElement("span");
            span.style.fontWeight = "bold";
            span.append(...label.childNodes);
            label.replaceWith(span);
        }
        for (const a of document.links) {
            if (!a.hash || !a.getAttribute('href').startsWith('#'))
                a.href = new URL(a.getAttribute('href'), 'https://duet.loptrlab.com/break/').href;
        }
    }""")
    page.add_style_tag(content="""
        @page {size: A4; margin: 17mm}
        body {font: 18pt/1.38 Arial, sans-serif; overflow-wrap:anywhere}
        small {font-size:inherit}
        h1,h2,h3 {line-height:1.15; break-after:avoid}
        h1 {font-size:30pt} h2 {font-size:25pt}
        p,li {widows:3; orphans:3; margin:0 0 .55em}
        a {color:#153862}
    """)
    page.pdf(path=str(output), prefer_css_page_size=True, tagged=True, outline=True)
    browser.close()
