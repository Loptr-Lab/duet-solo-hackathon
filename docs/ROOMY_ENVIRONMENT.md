# Loptr Lab Roomy environment
Verified October 5, 2026. The existing **Loptr Lab** community was reused.

## Verified setup and access
- [Community](https://roomy.space/did:plc:f62tthd7cmjpfvtlet2crpsq); the owner-authorized Roomy sign-in completed.
- Twelve new channels and their initial instructions/templates were created.
  Saved messages were checked after navigation/reload.
- Existing channels were retained. New channels were created with member Read & Write.
- General settings show **Invite only** joining and **Admins only** invite creation.
  These settings were retained. An existing invite is present; its code is not
  published here. The confirmed owner should use Roomy's Invite control to admit testers.
- Second administrator: not confirmed; no additional administrator was granted.
- Category headings DUET Playtesting and Loptr Lab Training were created, but
  channel placement remains under GENERAL. The channel prefixes and links below
  provide the two areas; category grouping is unfinished.
- Normal-participant joining/posting and keyboard/screen-reader onboarding remain
  untested. Owner-session access is not proof that an uninvited tester can join.
- No automatic GitHub sync, new Discord bridge or PDS game storage was implemented.

## Created channels
Links are member destinations, not invitation links.

| Channel | Purpose |
| --- | --- |
| [duet-start-here](https://roomy.space/did:plc:f62tthd7cmjpfvtlet2crpsq/01M45Y6MA3S2M1ER3V3BD9KPNY) | Welcome and production instructions |
| [duet-announcements](https://roomy.space/did:plc:f62tthd7cmjpfvtlet2crpsq/01M45Y95NEDJRJ536V23KDXVM0) | Release-card template and testing rounds |
| [duet-find-a-player](https://roomy.space/did:plc:f62tthd7cmjpfvtlet2crpsq/01M45Y96N5YPF95ZW6XJTSBQZP) | Paired remote testing |
| [duet-playtest-results](https://roomy.space/did:plc:f62tthd7cmjpfvtlet2crpsq/01M45Y97FBDQ51YWHQWSJGX6WJ) | Results and issue #70 |
| [duet-bugs](https://roomy.space/did:plc:f62tthd7cmjpfvtlet2crpsq/01M45Y9H3AAEB2KAV6HGQ5ATWM) | Reproduction and GitHub issue links |
| [duet-accessibility](https://roomy.space/did:plc:f62tthd7cmjpfvtlet2crpsq/01M45Y9J1V7MZT7JZXM8NWE9FD) | Keyboard and screen-reader findings |
| [duet-pixie-rules-review](https://roomy.space/did:plc:f62tthd7cmjpfvtlet2crpsq/01M45Y9JYWHKHTDADH08Q3WTD9) | Qualified review and issue #69 |
| [lab-training-start-here](https://roomy.space/did:plc:f62tthd7cmjpfvtlet2crpsq/01M45YA3TCEK75WZTFB86M5HQJ) | Project and learning-goal onboarding |
| [lab-project-work](https://roomy.space/did:plc:f62tthd7cmjpfvtlet2crpsq/01M45YA4RVK777Y5QJ7QJRTJ6V) | Project/task template |
| [lab-help-and-pairing](https://roomy.space/did:plc:f62tthd7cmjpfvtlet2crpsq/01M45YA5J5Z92FHBSSFBTQGYBT) | Help, pairing and review |
| [lab-show-and-tell](https://roomy.space/did:plc:f62tthd7cmjpfvtlet2crpsq/01M45YAFWR2BHME19YQ55QW66W) | Demonstrations and next learning steps |
| [community-requests](https://roomy.space/did:plc:f62tthd7cmjpfvtlet2crpsq/01M45YAGWAMW21TKR4KF8JZ9W6) | Access and moderation requests |

Training projects can include DUET, PIXIE Creator OS/device stewardship, narrative
provenance, Violet's Revenge and other linked Loptr Lab repositories. Membership
does not grant repository write access, professional oversight or admin status.

## Communication boundary — reviewed 23 December 2026

DUET guest play does not require Germ, Roomy, a staff contact, or a social
account. The owner has selected Germ for direct contact and Roomy for group
coordination as the preferred long-term communication approach to evaluate,
rather than building a separate proprietary game chat. These links are an
optional external handoff today, not working native/embedded chat or a
transfer of identity. Future integration requires separate scoped design,
provider compatibility, accessibility, security, consent and release review.

- **Player to player:** either player may choose direct contact using their own
  Germ card (shared voluntarily) or the recipient's permitted profile button in
  a supporting AT Protocol app. The game does not discover contacts, exchange
  cards, reveal another player's DID, send invitations, or infer consent from
  being seated in the same match.
- **Staff direct contact:** use an established, agreed direct contact only; a
  public gameplay link is not an invitation to a staff inbox. No staff identity
  or private contact is prefilled by DUET. Security-sensitive reports use the
  existing [security policy](../SECURITY.md), not public threads.
- **Player parties:** players may choose to coordinate in a separately configured
  Roomy group space. Check actual membership and visibility before sharing;
  do not claim a party room is already provisioned, private, or encrypted.
  Do not use a public-facing issue area for private party messages.
- **Public-facing community:** the Loptr Lab Roomy issue area is for non-sensitive questions, onboarding,
  announcements, redacted reproducible issues, and community coordination.
  Existing admission remains invite-only, not anonymous public read/write.
  Share only material appropriate to a community-visible channel; the provider
  does not claim Roomy is end-to-end encrypted. Transfer actionable redacted
  findings into GitHub deliberately, never private conversations or screenshots.
- **No automatic transfer:** DUET must not forward an Xbox account, player
  profile, game/room identifier, reconnect credential, message, private feedback,
  contact card or moderation record through an external handoff. Players control
  their own optional direct sharing. Never post room codes or reconnect
  credentials in the community issue area; never share a reconnect credential
  with another player.

### Germ declaration and guest fallback

The older static handoff embedded a fixed recipient and a fixed viewer DID, but
DUET guests have no verified viewer identity. The current page instead opens the
vendor's general guide without an identity, query, recipient or fragment. It
does not guarantee that a particular recipient is reachable. Do not assume that
a connected Germ identity or a public profile is permission to message.

A future **profile button** must use the recipient's current public
`com.germnetwork.declaration` and current policy. No declaration, missing
`messageMe`, unsupported visibility, or unavailable evidence: do not render a
recipient button. `everyone` permits continuing with the validated destination;
`usersIFollow` requires verifying the **recipient follows the actual viewer**;
a guest cannot satisfy that check without an identity. For permitted guests,
the viewer portion of the link may be omitted; never substitute an example,
owner or staff DID. Validate the declared URL before completing its fragment.
The recipient and messenger remain the authority over incoming messages.
This policy is a specification for future profile integration, not a deployed
DUET lookup, authentication or contact service. No Germ or Roomy account
settings have been altered.

References: [Germ's current declaration guidance](https://mark-germ.leaflet.pub/3mem22lhe222t),
[Germ DM user guide](https://www.germnetwork.com/using-germ-dm),
[Roomy official site](https://a.roomy.space/). The October Roomy settings above
are historical verified setup, not a fresh access or encryption audit.

## Copy-ready welcome
Welcome to Loptr Lab. We build, play and learn together. We build in public.

DUET players: use the current production testing packet, find a partner, complete
a real remote match and report what happened. Include the serving revision,
device/browser, input method, assistive technology and Pass/Fail/Blocked status.
Gameplay and optional feedback do not require AT Proto sign-in.

Training contributors: choose one project and one task. Share your learning goal,
repository/issue, expected outcome and a small demonstration when ready. A named
mentor or reviewer is present only if that person has accepted the role.

Treat shared messages as community-visible. Do not post passwords, OAuth tokens,
reconnect tokens, private room codes, medical details or other sensitive data.
Ask before sharing someone else's identifying screenshots or private messages.
Product participation does not imply consent to research.

PDS game records are required future work, not live functionality today. Standard
AT Proto repository records are public. Signing into Roomy or DUET does not itself
prove your matches are saved in your PDS.

## Copy-ready DUET round announcement
Round / date:
Production URL:
Serving revision / source commit / verified time:
Changed behavior:
Known issues:
Available help and sign-in:
Storage and posting status:
Required device/input cases:
Instructions: link the published PRODUCTION_PLAYTEST.md packet.
Results: post a redacted report here and link actionable findings to GitHub #70.
Qualified PIXIE rules/accessibility review: GitHub #69.
No deadline or successful test result is implied by an empty field.

## Training task template
- Project and repo:
- Learning goal and task/issue:
- Current source/PR:
- What I changed or tried:
- How I checked it:
- Evidence/demo:
- Help or review requested:
- Next step:
- Mentor/reviewer (only if agreed):

## Remaining verification
1. The owner sends an existing invite privately to a designated tester.
2. That tester joins with a normal participant account and checks the DUET and
   training instructions, member posting and report submission.
3. Test keyboard and screen-reader navigation; record failures rather than
   claiming accessibility acceptance from the channel setup.
4. Finish sidebar category placement if the Roomy UI supports reliable grouping.
5. Complete the production release card before announcing a testing round.
   Report hands-on evidence in GitHub #70 and qualified review in #69.
6. Keep GitHub as the source of code/release evidence and issue resolution.
   Copying actionable Roomy findings to GitHub remains manual.
7. The owner waived the #67/#68/#71 merge hold on October 5; human review remains
   pending. Keep production build approval and acceptance evidence separate.

## Storage and privacy boundary
Roomy's official site says data storage is transitioning to AT Proto as permissioned
data rolls out. Do not claim all Roomy messages already reside in each member's PDS
or that an invite-only space is end-to-end encrypted. Verify the deployed service's
actual privacy and storage behavior before inviting sensitive discussion.
References: https://a.roomy.space/ and https://tangled.org/roomy.space/roomy .
