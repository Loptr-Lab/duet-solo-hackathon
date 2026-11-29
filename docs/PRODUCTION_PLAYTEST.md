# DUET public production playtest
Prepared October 5, 2026. Loptr Lab builds in public. Test the actually serving
production game, report observed behavior, and keep proposed PIXIE features
separate from released functionality. A sandbox is optional developer evidence,
not a substitute for production playtesting.

## Release card: operator completes before inviting testers
- Test URL: https://duet.loptrlab.com/
- Cloud Run URL: https://duet-solo-hackathon-381121522073.us-central1.run.app/
- Serving revision, source commit, traffic, UTC verification time: Pending current verification.
- Previously reported revision: duet-solo-hackathon-00137-c98 at 100% traffic.
  This report alone does not establish the current source or configuration.
- Known issues, available sign-in/help features, posting enabled/disabled: Pending operator verification.
- Storage write/read evidence, TTL policy evidence and deletion contact: Pending operator verification.
- Test status: instructions prepared; production acceptance results Pending.

Record the deployed source from build/service evidence; do not substitute main,
a merged PR or the newest branch for the serving revision. Attach this release
card to each testing round. If traffic changes during testing, identify which
revision each result belongs to or repeat the affected case.

## Requirements and data notice
Two people use separate devices or browser sessions for a remote Classic match.
Include iPad Safari with VoiceOver and a keyboard/screen-reader tester; Fire TV
D-pad/VoiceView is a separate device case where available. Record OS, browser,
assistive technology versions and input method. Report blocked cases as Blocked,
not Pass. Local Fog Mode is not a remote multiplayer test.

Gameplay does not require AT Proto sign-in. A signed-in test is a separate,
optional case only when the operator confirms OAuth works on the serving build.
Do not request player passwords, app passwords or admin access.

**Signing in does not save a match to your PDS.** The implementation stores room
state and match logs in operator-controlled Firestore when available. Legacy
match logs contain room identifiers, reconnect tokens and move history; these
are not the anonymous feedback collection. Authentication/session and verified
profile records also use Firestore. Match-log player DIDs begin null; gameplay
does not connect its reconnect token to the OAuth identity.

Anonymous completed-game summaries and optional feedback are separate Firestore
collections. They have 30-day expiry fields in code; automatic deletion requires
an enabled TTL policy, which must be verified. Do not promise completed deletion
from a timestamp alone. Optional feedback can be skipped. Avoid personal or
sensitive information in feedback and public reports.

If project posting credentials are configured, a completed remote match can
trigger a short public result post through that project account. This is not a
full match archive or a record in each player's PDS. Before inviting testers,
state whether this is enabled and disclose/obtain agreement for public posting.
The current source has no per-player PDS game-record writer or retrieval path.
These code paths are not proof of successful production storage or posting.

## Player steps
1. Open the test URL supplied in the completed release card. Note the time and
   your device/browser/input method. Read known issues and the data notice.
2. Player A chooses remote play and creates a room. Share the room code privately
   with Player B, who joins from their own device. Confirm opposite seats, the
   same board and the same side to move. Never publish reconnect tokens.
3. Use the remote command box to submit a legal four-character move, for example
   e2e4 only if legal on that board. Both players check the new board, turn and
   move history. Attempt one illegal move: it must be rejected without changing
   the board or turn. Alternate turns.
4. Briefly disconnect one player and reconnect on the same device/session.
   Check seat recovery, board, history and turn. Also try a refresh; report
   precisely whether recovery works or needs a room/rejoin action.
5. Complete a real match. Both players should receive the same final outcome
   and be prevented from continuing the finished game. Record move count and
   any rule/announcement disagreement. Do not force a pass if completion fails.
6. With keyboard or VoiceOver, check reachability and labels of remote controls,
   turn/move/error announcements, focus after updates and reconnect, and the
   final result. Report exactly what was heard and where focus was lost.
7. Optionally submit a non-sensitive post-game rating/note after explicit
   consent; record success or error. Another tester skips it and checks that
   gameplay/result access is unaffected. A successful UI acknowledgement alone
   does not establish a durable storage write.
8. If AT Proto sign-in is available, separately sign in via your account's OAuth
   page, check /auth/me without sharing its identifiers, sign out, and confirm
   unauthenticated status. Play a match while signed in. Do not report PDS
   storage as passed: it is not implemented.
9. Follow the release card for PIXIE. PR #67's fixed answers and Outside Support
   page are merged in source; confirm the serving revision includes that merge
   before testing them. Check all eight topics, mixed/off-topic questions,
   Outside Support return and screen-reader focus/announcements. Record where
   help is available in local versus remote play. Compare answers against actual
   DUET mechanics and record disagreements. Keep Gemini credentials absent.
10. Open PIXIE ecosystem links and report broken destinations. Cross-project
    identity, private-context sharing and direct Creator publishing remain
    unconfigured; a working link does not establish those integrations.

## Report template
Copy this into [issue #70](https://github.com/Loptr-Lab/duet-solo-hackathon/issues/70)
for hands-on results, or a new issue for a reproducible bug:

- Test URL / serving revision / source commit (or Unknown):
- Date/time with timezone:
- Device / OS / browser / assistive technology / input:
- Case number / Pass, Fail, Blocked or Not tested:
- Steps, expected behavior, actual behavior:
- Was this a complete remote match? Outcome and move count:
- Screenshot or quoted announcement (redact room codes, tokens and account data):
- Did another player observe the same problem?
- Severity: game blocking, accessibility blocking, data loss, or other:

Qualified rules and screen-reader review goes in
[issue #69](https://github.com/Loptr-Lab/duet-solo-hackathon/issues/69).
Public testing and product improvement are distinct from consent for research;
do not treat participation as research enrolment.

## Operator evidence and acceptance
Players establish real-client behavior; the operator verifies persistence.
Privately correlate a designated test match with room/match documents, ordered
move history and final outcome, then verify readback. Confirm anonymous summary
and consented feedback write/read separately, TTL policies and deletion handling.
Do not paste database documents, room tokens, OAuth sessions or credentials into
public issues. A match can succeed while detached telemetry/posting writes fail.

Minimum observations before declaring a round successful: two real clients
complete a remote match and agree on outcome; invalid moves do not mutate state;
reconnect preserves the authoritative match; required keyboard/screen-reader
paths work; storage/feedback and configured posting have evidence or are explicitly
marked unavailable. Report scope and unresolved failures instead of calling the
whole build stable from CI alone.

The owner waived the #67/#68/#71 merge hold on October 5; those PRs are merged.
Qualified review remains pending under #69/#70. Owner Cloud Build approval and
serving-source verification remain separate steps; after deployment, exercise
fixed help and repeat affected cases in production. This packet does not approve
a deployment or mark any review requirement complete.

## Player-owned records and community destination

Player-PDS saving is required implementation work and remains unimplemented.
See [the PDS contract and acceptance checklist](PLAYER_PDS_STORAGE.md). Current production
testers should record this gap, not expect an existing save-to-PDS control.

The existing Loptr Lab Roomy community has [DUET tester instructions](https://roomy.space/did:plc:f62tthd7cmjpfvtlet2crpsq/01M45Y6MA3S2M1ER3V3BD9KPNY)
and [training onboarding](https://roomy.space/did:plc:f62tthd7cmjpfvtlet2crpsq/01M45YA3TCEK75WZTFB86M5HQJ), with saved templates and topic channels.
Joining is invite-only; the owner sends invitations. A normal-participant join,
posting and accessibility check remains pending. See [setup status](ROOMY_ENVIRONMENT.md).
Copy actionable findings into the GitHub issues above; no automatic
Roomy/GitHub/PDS bridge is configured.

## Break This Build 2027 — hands-free protocol (prepared November 3, 2026)

Continue the existing #70 acceptance work; no new contributor assignment or outreach is issued. The first reproducible Duet case is the existing static local Classic two-player recovery at `/duet/play/`. It is not proof of separate-device remote play. First Movement is the separate Rhapsody browser slice at `/ren-rhapsody/play/` on the paired preview, or its canonical project URL after an approved publication. Preserve the Halloween 2026 retrospective and artist/AI boundaries.

### Vendor evidence and setup gate

Checked November 3, 2026: [Augmental MouthPad](https://www.augmental.tech/) describes cursor, clicks and dragging; [VOX](https://www.augmental.tech/vox) describes dictation through macOS/iOS, including microphone use in Mac apps and text insertion on iOS. The VOX page links its hands-free chess demonstration. That demonstration motivates these tests; it establishes neither game's compatibility. No inspected first-party instruction establishes browser game-key mapping, sustained key down/up, repeat semantics, latency, or an iPadOS VOX game setup. Those remain blocked pending vendor documentation and a consented physical setup. Do not confuse unrelated products named Vox with Augmental VOX.

[MouthPad onboarding](https://onboarding.augmental.tech/) recommends Chrome for its onboarding exercises. This is an onboarding recommendation, not game compatibility or a prohibition on separately testing Safari.

### Four device cases

1. **First Movement / MouthPad:** one cursor starts; selects a direction and Jump separately; recovers from a deliberately missed ledge; pauses/resumes; finishes; restarts. First reproduce the ordinary hold/capture barrier: hold Right with one pointer, move it over Jump, and observe Jump is not activated. In the reviewed optional click-to-move mode, click a direction to latch, click it again to stop, or click the other direction to switch; Jump is a separate click. Verify mode-off, pause, blur/page hiding, and restart clear movement. No two-pointer gesture is allowed for this test. Where Quiet Beat exists on its own reviewed branch, separately test Start, tap along, tempo change, Stop, and page-hide stop. Do not claim that branch is live.
2. **First Movement / VOX:** establish the supported OS/app/browser combination and activation method first. Log which discrete actions actually produce browser events, then key-down/key-up/hold and timing. Try Start, Pause, Resume and Jump before movement combinations. If timing or holding is unreliable, retain the barrier and replay with timing assist; record latency and whether it helps. Assist supplies the beat boost, marks assisted results and excludes them from the best-score record. It is not a voice mapper or proof of VOX playability.
3. **Duet / MouthPad:** two consenting players, with the hands-free player using one cursor. Start a two-player session, select a piece, cancel by selecting it again, make a legal move, hand off, recover from a mistaken selection, finish a real match, and restart. Report any assistance or extra input. Setup time, fatigue, rest and recovery matter as well as move completion.
4. **Duet / VOX:** after verifying browser key delivery, map navigation, selection/confirmation and cancellation. Start and finish a session, alternate turns, cancel a mistake, and restart. Hold Select: `KeyboardEvent.repeat` must not select or commit another action. After a move, try the previous side's piece; wrong-turn actions must not change the board/turn. Test fresh duplicate voice commands separately: they need not set the repeat flag. No one may infer support from an ordinary keyboard pass.

### Result register

Use **planned**, **tested**, or **blocked**, with the result/limit stated separately. Never use tested as a synonym for passed.

| Track | Status on November 3 | Environment / build / reproduction and limit |
| --- | --- | --- |
| Ordinary pointer, First Movement | tested | Linux, Chromium 154.0.8037.57, automated mouse at 820×1100; paired `review/ren-development-record` candidate. Existing `play/tests/browser.cjs` replays barrier fix, separate clicks, pause/recovery/5-fragment finish/restart and timing assist. Final commit is recorded in the paired PR handoff. Not human or MouthPad evidence |
| Ordinary keyboard, First Movement | tested | Same Linux Chromium; existing default keyboard/browser regression plus optional timing-assist jump. Default flow and timing-assist source are separate from verified VOX delivery |
| Ordinary pointer and keyboard, Duet | tested | Linux Chromium 154, static local recovery from current main `ad55c088...` (game source unchanged); `scripts/verify-handsfree-browser.cjs` plays the same 34-move complete sequence through DOM squares and native keyboard navigation, cancellation/repeat/turn/restart. Both seats automated; not two independent people |
| Ordinary controls, Quiet Beat | tested | Optional `review/quiet-beat` at `e471e6d`; isolated scratch Chromium review tested Start, tap feedback, tempo selection to 72 BPM and Stop. Tempo used browser select automation; not a physical pointer/device acceptance. Excluded from main and hub release artifacts |
| Ordinary physical iPad Safari, both games | blocked | No physical iPad/Safari environment; browser/OS/device versions unavailable, not guessed. Repeat the four paths when available |
| Physical MouthPad, each game | blocked | No device/firmware/paired host available; exact OS/browser and fit/setup to be recorded before following cases 1 and 3 |
| Physical Augmental VOX, each game | blocked | No device/app or verified key-mapping/hold configuration; vendor macOS/iOS dictation documentation is not a supported game setup. Cases 2 and 4 remain gated |
| VoiceOver, each game | blocked | No Apple/VoiceOver setup; record OS/browser/VoiceOver/device and spoken output separately when testing |
| Independent completion and consented device sessions | planned | No participant recruited or contacted; scope, input setup, assistance, recording and fatigue/rest preferences require agreement first |

For every run copy: date/time; planned/tested/blocked; observed result; URL and exact commit/build; OS/browser version; device/firmware/app; mapping and event/hold/repeat evidence; steps; expected/actual; setup duration and assistance; optional fatigue/rest/recovery observations; reproduction artifact; next test. Do not collect private voice recordings or health details by default. Participants may stop at any time. Any physical session needs consent, comfortable setup and a clear exit path; outreach is a separate decision.

### Reproduce ordinary-input checks

Use the existing static site builders and serve the assembled hub at port 8042, then run:

```sh
PLAYWRIGHT_MODULE=/path/to/playwright CHROMIUM_PATH=/path/to/chromium DUET_TEST_URL=http://127.0.0.1:8042/duet/play/ node scripts/verify-handsfree-browser.cjs
```

The external browser tool adds no runtime dependency. Rhapsody's existing `play/tests/browser.cjs` remains its reproducible check. Neither browser script impersonates a physical device or mutates game state to reach the ending. Independent participants and actual iPad Safari, MouthPad, VOX and VoiceOver remain separate gates. Lead-search results belong only in the paired PR review handoff, not this public test surface.

## Integrated accessibility and PIXIE preview — November 29, 2026

PR [#121](https://github.com/Loptr-Lab/duet-solo-hackathon/pull/121) merged to `main` on November 29, 2026. The published build is commit `1d054ef978685b1eb93f40c63f7829e5e63e1052`; the Vercel review preview remains available through its expiring share link. Issues #69, #70 and #97 remain open for human and device acceptance.

### Observed browser results

A cloud Chrome browser exercised the Vercel preview on November 29. The browser version and physical device/OS were not available to record. Two local Classic matches completed from the primary game: one by clicking board squares and one by keyboard-only board navigation. Both followed the 34-ply tested line and ended with the game log announcing “Black's Rebirth has lost control. White wins.” These were automated browser actions, not two independent players or human accessibility acceptance.

The primary game's accessibility tree exposed board navigation instructions, square queries, typed commands, turn changes and the game log. Observed checks included an occupied-square query (`e2 has White Pawn`), a rejected illegal move, Escape cancellation, and rejection of a duplicate remapped key. The end-of-game log and winner were readable in the browser accessibility tree. This is browser accessibility-tree evidence; no screen reader was connected.

PIXIE coaching was off by default for both players. After a legal `e2e4`, White received the locally authored King’s Pawn tip; after a legal `e7e5`, independently opted-in Black received its reply tip. The tip explained the traditional connection without claiming DUET optimality. The “I'll take it from here” action hid the tip and disabled the player whose tip was shown. The Fog-mode stop button was also tested: it hid the tip and disabled White's coaching; a new Fog match left both players off. The three-tip cap, de-duplication, spoken stop phrase, undo/recovery/reconnection limits remain unverified.

Fog Mode started in the same primary game. An out-of-vision `d8` query returned “unexplored. You have no information on it.” The tested handoff sequence showed a private view reveal after each move. A separate 29-ply Fog run exercised opening, elevation-aware views, handoffs and several combat exchanges. The Classic line diverged at occupied-square moves because Fog combat damages instead of immediately capturing; later attempts also met blocked pieces. The game did not reach game over, so this is **partial**, not a completed Fog match. After White's Rebirth defeated the pawn on f7 and advanced, h5 correctly reported last-known White Rebirth data with a staleness warning. This matched the move log and was not a defect. An opted-in White received the King’s Pawn tip on White's next revealed turn after Black replied; it included terrain/elevation context and did not disclose board information. The Fog tip was stopped and a new match reset both players to off. Fog victory, long-match hidden-information leakage, three-tip/de-duplication and recovery/reconnection limits, and audio privacy need more playtesting.

The audio settings disclose local-only voice behavior, separate cue and speech settings, and report that no installed local voice is available in this browser. No spoken narration was heard or accepted. Do not treat visible controls as proof of speech output or of screen-reader compatibility.

### Route and build evidence

Actual HTTP requests against the expiring Vercel review preview returned 200 for `/`, `/break/duet/`, `/break/duet/play/`, `/pixie-coaching.js` and `/style.css`. After the merge, GitHub Pages deployment completed successfully from `main`; production requests to `https://duet.loptrlab.com/`, `/?play=local`, `/style.css`, `/pixie-coaching.js`, `/images/IMG_3383.png`, `/break/duet/`, `/break/duet/play/` and `/break/duet/review.html` returned 200. The legacy play route renders a compatibility handoff that continues to `/?play=local`. The main Vercel deployment is READY but protected by SSO; the public production entry is the existing GitHub Pages domain. No production remote multiplayer service or boundary was changed.

The initial post-merge CI and Pages build exposed a stale test assertion that expected the former one-argument `submitPlayerIntent` signature. After updating that assertion, GitHub CI passed all 37 tests and the GitHub Pages build/deployment completed successfully on commit `1d054ef978685b1eb93f40c63f7829e5e63e1052`. Locally, `npm run build:pages` and the focused route/Pages tests passed (4 tests); the full local `npm test` could not load the existing `socket.io` package because it is absent from this checkout. Separately, the existing `node --test test/fullMatchFlow.test.js` regression had passed during the branch playtest. No production multiplayer service was modified or tested as part of this publication.

### Acceptance still pending

No iPad Safari, VoiceOver, MouthPad, VOX, Fire TV VoiceView, or independent human tester was available. Mobile/iPad/desktop responsive widths, 200% text scaling, touch-target size, contrast/focus in physical use, and reduced-motion behavior were not manually accepted. Spoken narration and physical audio were not tested. Complete Fog match, the full coaching-limit/recovery matrix, and a separate deployed remote multiplayer regression remain outstanding. Keep existing human gates #69 (qualified game/accessibility review), #70 (full-match/device acceptance), and #97 (human keyboard/screen-reader evidence) open.

### Tactical conflict choice checkpoint — preview only

The opt-in `?playtest=1` preview now pauses before a legal Fog move onto a visible enemy-occupied square. The player can resolve the conflict using the current Fog combat rule, enter and run another coordinate move through normal validation, cancel without changing the board, or enter an optional strategy note and restart Fog Mode from its normal starting position. The note is visible to both players on the shared screen; the prompt asks testers not to include information concealed by Fog. The anonymous record stays in the browser. A player may export it for repository review or review/edit a text summary, copy it, and manually post it on the public [DUET Playtest Feedback board](https://userinput.app/s/did:plc:wa3u3bat5knu2hguqmq7siq4/3n3hkoettbg2w?lang=en). UserInput requires a signed-in account to post. Posting there keeps feedback attributed to the player's AT Protocol identity and connected to their audience; the board's authorship record can support future founding alpha tester recognition, perks, or titles. This is optional and not a requirement to play or test. A separate form could welcome testers without AT accounts if its access settings are verified, but it would not provide the same AT-attributed audience/recognition trail unless a player voluntarily identifies themself. Players without an account can keep or export their note today; this build has no anonymous posting or automatic upload/API integration. The copyable summary omits outcomes withheld by Fog and includes the visible combat result. Checkpoint automation tests cover the current combat choice, alternate move, cancel, same-mode restart, and hidden-outcome omission. These checks do not establish human accessibility acceptance.

**Observed preview run, November 29, 2026, commit `eb434bcd063aed1f5e209f590b9a5aefdadf4037`:** using coordinate commands, White played `e2e4`, Black played `d7d5`, and White submitted legal `e4d5`. The checkpoint paused before combat. Choosing the current rule produced the visible result “White Pawn attacks Pawn on d5 for 4 damage (6/10 HP left). Pawn holds position,” then handed the turn to Black. The editable share text and clipboard contained that event and no pre-move hidden information. Black's query of `e2` earlier reported unexplored. No UserInput post was submitted. This is a partial, single-browser gameplay check—not a completed match, independent human playtest, or screen-reader acceptance.

**Player choice observed in the preview, November 29, 2026, build `6a162a9045c4ce435da28686a5b744c6a6b28009`:** after `e2e4` and `d7d5`, the player submitted legal `e4d5`, then chose **Resolve with current Fog combat rules**. The preview ran the existing attack: White Pawn attacked the Black Pawn on d5 for 4 damage; the target remained at 6/10 HP, the attacking Pawn held position, and the turn advanced to Black. This entry is transcribed from the observed preview status and game log; it was saved here for review without player identity or hidden-square data. It is one playtest observation, not a rules approval or accessibility acceptance result.

```json
{
  "checkpoint": "fog-occupied-square-combat",
  "mode": "Fog",
  "attemptedMove": "e4d5",
  "playerChoice": "resolve-current-fog-combat",
  "accepted": true,
  "result": "White Pawn attacks Pawn on d5 for 4 damage (6/10 HP left). Pawn holds position.",
  "outcomeWithheld": false
}
```

This is a paced playtest interaction, not a new combat system. The current Fog implementation resolves occupied-square attacks through per-piece HP and attack damage, with elevation affecting damage. Cards/dice are not wired into this two-player mode; `docs/design/dueling-systems.md` marks card conflict arbitration as open and places the card stage later in the progression. The Federation Commander / Federation & Empire references inform the turn-based tactical pacing only; no rules have been copied. Keep external rules review #69 and human/device gates #70 and #97 open.
