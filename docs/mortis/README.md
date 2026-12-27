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

## First Encounter — December 23 roleplay design review

Reuse the existing [host-kit section](https://duet.loptrlab.com/break/community-host-kit.html#first-encounter), the local guest game, physical Classic rules, and the previously planned 75-minute First Encounter. No new page, charge, PDS integration or live store change. The proposed online self-guided encounter and in-person roleplay use the same fictional prompt: what would your character protect, and why choose capture or protection? A physical character card, invented name or own public RPG Actor profile is equally valid. Choosing not to share is valid. No character-art format mandates; detailed approved canonical art remains separate from optional player sprites.

During welcome (0–10), offer private/invented names and explain optional expression. During setup (10–20), introduce the fictional dilemma and demonstrate the existing game. The rest of the local Classic host schedule remains untouched. Online visitors may read the prompt and try the local guest route; distinct remote client and hosted acceptance remain closed (#70). The host-kit changes are a web supplement to December 16's printable PDF, not an undisclosed replacement edition.

Existing [Architecture Lab](https://ceo.loptrlab.com/duet_engine_architecture/) read-only lookup was exercised against a real public account on December 23. It retrieved both modern and legacy Reverie records as reference-only, with duplicate displays; no sprite lookup, authentication, statistics authority or writing occurred. Any future reuse must preserve provenance, distinguish both shapes, prefer the explicit modern per-system record without erasing the old one, and never infer game authority from generic/custom, Reverie or unrelated systems. No Veiled Dominion stat record is assumed. Optional actor acquisition remains a link at this stage.

[Lore Farm Explore](https://lore.farm/explore) is the public entry; search the world `veileddominion.loptrlab.com`. The indexed API on December 23 reported two characters, two curators, one declaration and zero canon entries. Neither linkage nor character selection is acceptance by a curator. Canon, rights and approval stay with current authorities. The story's choice or lesson does not automatically become public lore.

Future Ink choices and raw reflections remain participant-local by default (do not assume a persistence implementation). Share-safe fictional attributes may be volunteered through RPG Actor, and selected fictional lore proposed separately through Lore Farm curator review. No raw reflections, personal information, inferred traits or choice history on a public PDS. No writes, import, registration form, collection, analytics or invitation workflow is introduced. The public roleplay path is not a research enrollment or a release of the private rehearsal.

## Closed until approval

No approved host, slot, private intake/storage or deletion schedule verified. The rehearsal uses fixed choices, no endpoint and no persistence. Keep it outside the store. Before enabling requests, approve all four, verify host-only permissions, private withdrawal and deletion including copies, and repeat synthetic delivery, cancellation and confirmation testing. No remote offering until two independent devices complete #70 room checks. Never record codes or tokens.

## Evidence and human checks

17 December 2026 · Chromium, captured store and local Pages. Panel, journal link and rehearsal fit 320, 768 and 1440 CSS pixels. Tab followed all three actions with a white 3px outline and black surround. Gold #f4d06f on #111 exceeds 12:1. Enter reached planning. Rules opened directly, the PDF downloaded and local two-player entry worked. Empty alias produced a prompt. Synthetic email and handle requests each reached unconfirmed status and withdrawal. No backend tested. Poppler extracted text and heading tags in source order.

Physical acceptance remains unverified. After merge, testers should record build, iPad model, OS, Safari and VoiceOver versions. Check portrait, landscape, zoom, external keyboard, heading rotor and link names, focus after navigation, local play announcements and synthetic validation/status. Save the PDF in Files, reopen offline and read headings, lists and links in order. Record failures without personal data.

## December 27 — centralized pre-launch and January pilot (review)

Use the single existing [Mortis by Candlelight First Encounter / host kit](https://duet.loptrlab.com/break/community-host-kit.html#first-encounter) as the canonical public source for local play, rules, the event plan and a free self-guided original Skyway narrative. The Skyway branching story is a visual, static, browser-based pre-launch demonstration; visitors choose a fictional route and how to invite or give space to another player, then reach the same DUET table. Links and text are the interaction; no data collection, new service, physical-location requirement, geographic guarantee or actual city navigation. Do not claim remote multiplayer acceptance or new gameplay mechanics.

January playtest scope: DUET Classic is primary, using the existing 75-minute plan with borrowed boards or shared devices. Minneapolis Central Library is a candidate venue, not a confirmed partner/date. Ask staff to confirm suitability under [room-use policy](https://www.hclib.org/en/programs/meeting-rooms/meeting-room-use-agreement) for a free, non-wagering strategy session without sales/games of chance; verify accessibility, quiet seating, capacity and logistics. No invitations, room booking, publishing or new intake are authorized by this draft. Last Relay remains an optional training/prototype exercise, not the condition for a launch. AI-assisted and manual learning are equally valid; social connection and agency are the aims.

Acceptance: verify all six Skyway anchor targets on the built host kit, both routes and invitation/space outcomes, the existing guest game, physical rules and Training links; keyboard, heading order and 320px reflow. Confirm no external data requests originating from the demo, no altered rules or game state, no route claims, no duplicate stylesheets or separate launch hub. Native iPad/VoiceOver and independent participants are separate human test cases.
