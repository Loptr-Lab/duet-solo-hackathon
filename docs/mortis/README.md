# Mortis by Candlelight review

Extends #136. Keep #69, #70 and #95 open. PR #137 owns stylesheet changes. The separate four-player starter remains external. No game logic, rule decisions or live store edits.

## Local review only

From the repository root, run the following with Node, Python 3 and curl. Never deploy this local output. Run the Pages build again to clear the captures before any release.

```
npm run build:pages
python3 docs/mortis/review.py
python3 -m http.server 8080 --bind 127.0.0.1 --directory _site
```

Visit [/shop/](http://localhost:8080/shop/), [/shop/veiled-dominion/](http://localhost:8080/shop/veiled-dominion/), [Rojo Ledger](http://localhost:8080/shop/p/the-rojo-ledger/) and [synthetic rehearsal](http://localhost:8080/rehearsal.html). The local captures retain Squarespace styles, strip existing scripts and route DUET links to the local Pages build. Checkout, existing injection scripts and editor behavior are outside this simulation.

Rebuild the print edition with Python Playwright and /usr/bin/chromium using `python3 scripts/print-duet.py`. The HTML download href names the output. Update it and the edition line together when versioning. The edition date is the source date.

## Squarespace 7.1 handoff

After approval, preview footer.html as one block at the end of Website Tools → Code Injection → Footer, after the existing dlm-next-door and product description scripts. Preserve those scripts, site styles and commerce blocks. Do not save to production during review.

- /shop and /shop/veiled-dominion share the product list template. Insert immediately before the first [data-sqsp-section="product-list"] section. The script limits the panel to those two paths.
- /shop/p/the-rojo-ledger gets one link immediately after .product-meta .product-title, above the cart and separate desktop/mobile descriptions.
- Verify the actual editor preview, header clearance, fragment navigation from the journal, category transitions and unchanged cart. Verify the production PDF endpoint before publishing the block. Roll back by removing only this block.

## Closed until approval

No approved host, slot, private intake/storage or deletion schedule verified. The rehearsal uses fixed choices, no endpoint and no persistence. Keep it outside the store. Before enabling requests, approve all four, verify host-only permissions, private withdrawal and deletion including copies, and repeat synthetic delivery, cancellation and confirmation testing. No remote offering until two independent devices complete #70 room checks. Never record codes or tokens.

## Evidence and human checks

17 December 2026 · Chromium, captured store and local Pages. Panel, journal link and rehearsal fit 320, 768 and 1440 CSS pixels. Tab followed all three actions with a white 3px outline and black surround. Gold #f4d06f on #111 exceeds 12:1. Enter reached planning. Rules opened directly, the PDF downloaded and local two-player entry worked. Empty alias produced a prompt. Synthetic email and handle requests each reached unconfirmed status and withdrawal. No backend tested. Poppler extracted text and heading tags in source order.

Physical acceptance remains unverified. After merge, testers should record build, iPad model, OS, Safari and VoiceOver versions. Check portrait, landscape, zoom, external keyboard, heading rotor and link names, focus after navigation, local play announcements and synthetic validation/status. Save the PDF in Files, reopen offline and read headings, lists and links in order. Record failures without personal data.
