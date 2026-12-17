# todo.md

## Completed (Phase 2)

- [x] **Card art preloading**: Pre-caches card images on app load in `src/utils/imagePreloader.ts` to eliminate render lag/pop-in.
- [x] **Idle turn auto-skip with 5s animated progress bar**: In `OpponentTurnModal`, when Mowu has nothing to do, a 5-second countdown runs with a visual progress bar. Space/Enter or click skips immediately; hovering pauses. Never auto-skips attacks or spell casts.
- [x] **Tax Collector Mowu counter fix**: Removed initial counter; now enters clean at 3/3 and accumulates counters only when 2nd spell is cast.
- [x] **Commander card deduplication**: Added `signatureCommanderId` system so commanders only summon their own signature cards.
- [x] **5 Commander Brackets**: B1 Exhibition, B2 Battlecruiser, B3 Clash, B4 High-Power, B5 Unlimited. Names, expectations, restrictions and turn guidance (around 9 / 8 / 7 / 5 turns; Unlimited any turn) follow Wizards' Dec 14, 2026 beta (ADR-026; previously Oct 2025, ADR-017).
- [x] **Rebalanced Mowu Commanders**:
  - B1: Left-Facing Mowu (👈) and Chair-Sitting Mowu (🪑) (gimmick-only, no stax/infect).
  - B2–B5: Tax Collector Mowu (🐕) & Scholar Mowu (📚)
  - B2–B3: Mecha-Mowu (🤖)
  - B2–B4: Warlord Mowu (⚔️)
  - B3–B4: Alchemist Mowu (🧪)
  - B4–B5: Archmage Mowu (🌀)
- [x] **Chump Blocker Expansion (7 variants)**:
  - Generic Chump Blocker (1/1 Defender)
  - Hardy Shield Bearer (0/5 Defender, Reach)
  - Slippery Chump Blocker (1/2 Defender, First Strike, Reach)
  - Deadly Chump Blocker (1/1 Defender, Deathtouch)
  - Contaminated Blocker (1/1 Defender, Toxic 1, poison on death)
  - Indecisive Chump Blocker (1/2 Defender, loot on death)
  - Definitely Not a Chump (1/2 Defender, Banding, Horsemanship, Shadow, etc.)

---

## Bugs/Tweaks/Feedback

- Skull icon for creatures, X for enchantments? Kept intentionally as a nice touch!
- **Rule: outside of Bracket 1, Mowu does *something* every turn.** No idle turns in Brackets 2–5.
  "Something" doesn't mean a bomb: a cheap creature, a counter on an existing permanent, a small tax, or
  recasting/buffing his commander all count. Big swings (wipes, combo pieces, finishers) stay occasional.
  Bracket 1 (Exhibition) can still have quiet turns, but should lean into its theme when it acts.
  Custom and Solitaire are unchanged. Even if we have to dial down the strength of some cards and add more.
  (Phase 3; see ADR-018.)
- [x] **Victory screen: bracket stats, no verdict.** Shows the selected bracket, its expected game length and
  the turn you won on. No wording, so wins that are too fast *and* too slow are both visible and left for the
  user to interpret. (Done in Phase 3 Batch 0.)
- **Every Mowu action needs a source the player can answer** (ADR-019): either a card being cast (counterable)
  or printed text on a permanent (removable). No tokens/counters appearing from nowhere, no eminence-style
  command-zone abilities, no activated abilities.
- [x] Commanders play to their plans/archetypes (Phase 3 Batch 3).
    - [x] Voltron Mowu casts his commander, grows it each upkeep, recasts it, and suits up with equipment.
    - [x] Combo Mowu assembles pieces (B4 three, B5 two) of different types, with a tracker and warning.
    - [x] Every other Mowu has a signature playbook (taxes, study/lessons, tokens, poison, B1 themes).

## Up Next

- **Simulation findings (baseline 2026-12-15, `docs/SIMULATION-REPORT.md`).** Brick-wall kill turn vs the band
  (official turns ± 1). Not acted on yet: plan changes after the current playtest round.
  - **Warlord is the calibrated one**: in band at B2 (83%), B3 (93%), B4 (90%). Use as the reference.
  - **Mecha-Mowu too fast**: median T6 at B2 (band 7–9), T5 at B3 (band 6–8); always commander damage (upkeep
    growth + equipment). Matches the playtest suspicion.
  - **Alchemist slightly fast at B3** (median T5, 50% too fast), spot on at B4 (99% in band).
  - **Archmage too slow at B4**: combo median T9 (band 4–6); pieces arrive late/unreliably (no tutors).
  - **Tax Collector a bit slow** (median T9–10 at B2–B4; wins by commander damage with a 3/3), **Scholar far too
    slow and erratic** (median T13–14, SD ~5). Caveat: the brick wall ignores taxes/discard, so control Mowus look
    slower than they play, but they still need a real finisher.
  - **B1 Mowus are inert**: median T16–17 or survive (band 8–10). Casting only every 6 turns is too quiet even for
    Exhibition's "around 9 turns".
  - **Consistency is inverted**: spread is tight for aggro Mowus at B2 (SD ~1) but wide for Archmage at B5 (SD
    2.2) and Scholar everywhere; officially higher brackets should be *more* consistent.
  - Interaction rises with bracket for every Mowu, as intended.
  - **Owner responses (2026-12-15), for the tuning pass:**
    - *B1 stays quiet*: a quiet themed opponent is the intended Exhibition experience, even if off the official
      number. Not a tuning target.
    - *Mecha-Mowu*: remove the upkeep +1/+1 trigger; grow through equipment only. What-if sim (same seed):
      B2 median T6→T7, in band 17%→68%, SD 0.6→1.0; B3 median T5→T6, in band 38%→62%, SD 0.5→0.7. Still a bit
      fast at B3, so maybe slightly weaker B3 equipment.
    - *Scholar* (Control / Draw, not spellslinger): slow because nothing in his deck kills; he only wins via generic
      creatures. Refined proposal (owner, inspired by the *structure* of their Eligeth deck, not copying it): study
      counters are his "card draw", with draw-matters payoffs:
      - ping on study: "Whenever Scholar Mowu gets a study counter, you lose 1 life" (slow, steady clock);
      - a scaling finisher, e.g. "Tome Golem": P/T = study counters on Scholar Mowu;
      - maybe one more study source besides Study Group. No mill (the app can't track the player's library).
      Gives three distinct "deny, then win" Mowus: Tax Collector locks you out, Archmage assembles a combo,
      Scholar builds inevitability.
      **Revision (owner, 2026-12-15): don't put the counters on Scholar himself** (single point of failure; his
      counters vanish with him). Chosen direction: **Amass Knowledge**, like Amass/Army:
      - "Amass Knowledge X: put X study counters on your Knowledge token; if you don't control one, first create a
        0/0 Knowledge token." Any card can carry it, so it's a difficulty knob.
      - Token protection scales by bracket (e.g. none B1–B2, ward 1 B3, ward 2 / hexproof B4–B5).
      - Scholar Mowu accelerates it: start with "+1 extra study counter" rather than doubling (doubling compounds
        and makes him swingy).
      - Decided (owner): the token is a **noncreature artifact or enchantment** (a creature from the start would
        attack early as a 2/2 into blockers). A separate late-game card can **animate** it as the finisher, e.g.
        "Awaken the Archive: your Knowledge token becomes an X/X creature, where X is its study counters."
        Lessons are **milestones** that don't remove counters ("whenever it reaches 3, 6, 9… you discard a card
        at random"). Ping-per-study-counter and scaling permanents key off the token.
      - Power is split across two targets (token = progress, Scholar = accelerator). All effects are printed text
        on permanents (ADR-019).
    - *Archmage*: no tutoring (there's no hand). "Paint by numbers": once a piece is available and affordable it's a
      priority play (like his commander), with per-piece min turns tuned so B4 assembles ~T4 and resolves ~T5.
      Tutor design (owner, 2026-12-15; replaces the tutor-permanent idea, since tutors are spells): his tutor is a
      normal spell, "Mowu searches for a combo piece" (no specific piece named, no banner, no "hand" for the player
      to track). Resolves: a missing piece is his priority play next turn. Countered: he can't cast combo pieces
      this turn or next; after that, normal rules. Put the lockout on the card as reminder text, e.g. "(If this
      spell is countered, Mowu won't cast combo pieces this turn or next turn... probably.)", so it's transparent without
      the app announcing anything. The "probably" (owner) is deliberate wiggle room: the rule is guaranteed for now,
      but the wording stays true if we later loosen it (e.g. at higher brackets or higher mana, letting a second
      tutor chain straight into a piece) and covers edge cases or bugs.
    - *Tax Collector*: slow kill turn is fine: his win is a lock-out (taxes / resource advantage), not damage.
      Possible extra sim metric: "tax pressure" (total tax per spell in play by the expected turn).
    - *Consistency*: owner wants Mowus not too varied in speed/power, but games shouldn't feel the same. Cause:
      guaranteed engines (upkeep growth) make Mowus deterministic; Mowus that depend on the planner's random card
      picks swing widely. (Mowus have no hand or deck; owner explicitly doesn't want that simulated: that's what
      Forge/Arena are for.) Proposal: a
      spread target alongside the turn band (e.g. middle 80% of games spanning ~2–4 turns), and report P90−P10.
      Levers: fewer guaranteed engines widen spread; priority plays/schedules narrow it.

- **Align Mowu's tuning with the Dec 2026 brackets (tuning pass).** See ADR-026.
  - Fast mana is now the Clash → High-Power dividing line: decide deliberately that B3 Mowu has no "fast mana"
    (his +1 ramp from turn 3 reads as ordinary ramp) and B4+ does (the +1/+2 ramp).
  - Idea: mark Mowu's strongest cards as his own "Game Changers" (full wipes, Rule of Paw, Release the Hounds,
    combo pieces) and cap them with the official budgets: none at B1–B2, up to 3 at B3, up to 6 at B4, any at B5.
    Possibly by category (Disruption, Tutors, Resource Advantage, Permanent Fast Mana, Combo Pieces).
  - **Fake fast mana cards (owner idea, 2026-12-15).** Replace (or mostly replace) the invisible B4–B5 ramp table
    with mana permanents Mowu casts: budget = turn + mana from his permanents. Makes his acceleration answerable
    (destroy the rock; fits ADR-019), matches "fast mana is the 3→4 line", and adds realistic variance. Gating:
    a Sol Ring analogue in every bracket (Wizards keeps Sol Ring everywhere), ordinary ramp (signets) B2+,
    permanent fast mana B4+ (count toward Mowu's Game Changer budget: ≤3 at B4, any at B5). Draft cards:
    Sol Ring-a-Ding ({1}, +2), Mox Bone ({0}, +1), Ancient Kennel (land, +2), Chrome Muzzle ({0}, +1; Mecha),
    Grim Doghouse ({2}, +3; Mecha), Gaea's Dog Bed (land, +1 per creature; Warlord), Treat Vault ({1}, +3 then
    a turn off; B5 Archmage), Kibble Signet ({2}, +1; ordinary ramp), Dark Treatual (instant, +3 this turn;
    Alchemist). Mowu plays rocks as soon as he can. Design together with the Game Changer budget idea above.
  - Note for reading playtests: new B4 High-Power = upper end of the old B3 ("3.5"), so Jodah ("strong 3 / weak
    4") most likely belongs at B4 now; B4 is the key bracket to test him at.

- [x] Floating +/- numbers on the player's life total (friction batch).

- [x] **Pup Soldiers can't block? (playtest 2026-11-18).** Done: Pup Soldiers and Toxic Spores can't block. Leaning yes: removes most blocking ambiguity in Warlord
  games (a stack of 7 pups with no blocking rule is hard to adjudicate), fits the aggro archetype and the flavour
  ("eager pups only charge"), like real go-wide tokens. Cost: Warlord must race (fine per ADR-024; pairs with
  insurance cards). Alternative: keep them able to block under whatever blocking rule is chosen (see "Clear
  blocking rules"). Same question may apply to Toxic Spores.

- [x] **Clear blocking rules (playtest 2026-11-18).** Option 1 done (rule in Help, "Blocks if able.", ADR-025); app-assisted blocks still Phase 4. Several "Blocks your biggest attacker if able" blockers plus
  evasion (e.g. one unblockable attacker that isn't the biggest) make it unclear who blocks what. Current
  reading: "if able" skips attackers it can't legally block; several such blockers double-block your biggest
  blockable attacker. Owner wants assignment to be straightforward. Options to decide later:
  1. One documented blocking rule in Help (e.g. "blocks if able" creatures each take a different attacker,
     biggest first; extras double up), with card text shortened to "Blocks if able."
  2. App-assisted blocks in the Phase 4 combat screen: player enters attacker powers / ticks unblockable,
     app assigns Mowu's blocks by the rule.
  3. Fewer forced blockers: some become plain Defender or "can block an additional creature".

- [x] **Tap Mowu's attackers (bug, playtest 2026-11-18).** Done (friction batch). Attackers stay untapped, so they look able to block
  on the player's turn. Fix: when Mowu's combat happens, attackers without Vigilance (printed or granted by
  equipment/anthems) become tapped; they untap at the start of Mowu's next turn (his untap step). Show tapped
  cards clearly (turned sideways or a "Tapped" badge). Pure logic in `src/logic/` with tests.

- **Insurance cards for each Mowu's own weak spot (idea, owner, playtest 2026-11-18).** Fits ADR-024: covers
  Mowu's *own* known weaknesses, as a real deck builder would, rather than reading the player. Mostly static
  text the player respects when resolving their own spells (the app needn't detect anything). First ideas:
  - Warlord (board wipes): enchantment giving his creatures indestructible, or a rebuild card.
  - Mecha-Mowu (removal on his one threat): equipment granting hexproof/ward while attached.
  - Tax Collector (creature decks): a tax on creature spells or on every spell.
  - Scholar (fast aggression): cheap high-toughness blockers, or a fog-style "prevent combat damage" card.
  - Archmage (exposed combo pieces): Arcane Sentinel exists; maybe one more protective piece.
  - Alchemist (poison needs to connect): evasion for his Toxic creatures (Flying, "can't be blocked").

- [x] **Auto-continue where waiting adds nothing (Phase 3 tuning pass).** Done (friction batch). The Phase 2 progress-bar auto-skip
  (5s, hover pauses, Space skips) only fires on *idle* opponent turns, which Phase 3 made rare (Mowu acts
  every turn from B2). Extend it to: the end-of-turn summary after a turn with **no combat** (the player has
  already stepped through each cast). Never auto-continue: individual casts (the player may want
  Countered), combat (blocks/damage), combo warnings or a loss.

- **Smarter attacks (Phase 3 tuning pass).** Partly done: Scholar, Archmage and Chair-Sitting Mowu now have Defender; a general attack rule is still open. Mowu attacks with every non-Defender creature, so engine
  creatures make suicidal attacks (playtest: Scholar Mowu's 1/4 swung into a 7/7, though his value is his
  upkeep study trigger, which doesn't need him to attack). Options: give Scholar Mowu Defender (simple, and
  it signals he's an engine); or an attack rule where creatures with upkeep triggers or static buffs, or power
  well below toughness, stay home unless the attack is "safe" (evasion, or Mowu's biggest creature).
- [x] **Combat screen copy.** Done: combat screen has life (and Toxic/commander) controls and explains blocking. "Assign blockers and take damage as needed" doesn't say *how*: today the player has
  to end Mowu's turn first (the modal covers Player Status). Proper fix is Phase 4 combat resolution; until
  then, at least reword the hint.

- **Commander-targeting removal (Phase 3 tuning pass).** Almost all of Mowu's removal targets "your creature
  with the highest power", which misses commander-centric value engines (e.g. Jodah: rarely the biggest
  creature, but the thing a real table works through protection to kill). "Your commander" is always
  identifiable, so add fake cards that go after it, scaled by bracket:
  - targeted (destroy / exile / loses abilities): player's hexproof, protection, indestructible still apply;
  - untargeted at B4–B5 (edict "sacrifice your commander", "your commander's abilities don't work while this
    is on the battlefield"), like strong tables getting around protection;
  - commander tax pressure (bounce / back to the command zone).
  Weight toward control archetypes (Scholar, Archmage). Compare against the baseline playtest (Jodah, Nov 2026).

- Phase 3 (`docs/PHASE-3-PLAN.md`): opponent turn engine, commander zone, archetype playbooks.

## Phase 4

- New archetypes: Flying, Aggro, Chaos, group hug/forced draw, mill.
- Combat resolution (see Backlog "Attack modal" item).
- [x] Archetype specific playbooks (Phase 3 Batch 3):
  - [x] Voltron equipment buffs
  - [x] Combo piece tracker
  - [x] Stax escalation (tax counters + Surprise Audit, Rule of Paw at B5)
  - [x] Token swarm multiplication

## Backlog

- Art: see `docs/ART-LIST.md` (`npm run placeholders -- --status` shows what's still blank).

- Attack modal should show all attacking creatures? Make it more fleshed out. Have a UI for declaring whether an attacker is blocked, survives/dies etc. Have the Player status card and a version of the battlefield card. And have damage/cmdr/infect auto apply if not blocked.
- [x] Add more cards! (Phase 3: 33 archetype cards, 5 generic, 2 tokens; more welcome)
- [x] Rework some of the existing cards. (Phase 3 Batch 4: numbers in `CARD_TUNING`, clearer text)
- [x] Reword or remove some of the reminder text. Particularly the must attack and must block. (Phase 3 Batch 4)
- [x] Setting to enable/disable specific commanders. So people don't have to play against Infect Mowu if they don't want. (Phase 3 Batch 5)
- Separate settings page from new game page?

## Long term

- Deploy to where old mowu lives
- Integrate into commander bag? "Click here to playtest this deck" and have it redirect and auto fill deck name, bracket etc.
