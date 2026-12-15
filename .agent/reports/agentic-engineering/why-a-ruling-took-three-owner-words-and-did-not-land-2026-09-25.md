# Retrospective: why a ruling took three owner words and did not land

The arc: this estate's work from the 2026-09-24 retrospective (~11:00Z that day) to 2026-09-25
12:00Z: the exchange seat's tenure (pull requests 191 to 210), the Codex dialogues lane, the
folds, the handoffs, and the consolidation's launch. Depth falls on one thread, the owner's
2026-09-24 test-doctrine ruling, because that is where the window's cost concentrated. Seat:
Geyser rides Pewter (eeecbd), standby, at the owner's word (2026-09-25, this session's chat:
"please perform a retro on all recent OCE work"; after a compaction, "continue the retro,
question previous assumptions"). Run on `claude-opus-5-5` until the compaction and on
`claude-fable-5-1` after it; the seat's comms identity still registers the first. Run under the
retrospective skill with metacognition, reason, concept exploration, a bounded free-play pass,
and two assumptions-expert reviews (one on each draft), whose citations were then read at
source. Every time, count and SHA below was read from its source while this was written; the
ones that could not be are marked.

## The question

Why did a ruling the owner made once need three owner words in this estate over twenty-three
hours, and still not land?

## Timeline (primary sources; times UTC)

- **2026-09-17 ~20:2xZ and 2026-09-19 16:1xZ.** The dedicated consolidation reaches its
  directive step at 51% and then at 32.4%, and cards the owner both times (the 2026-09-20
  retrospective's table, lines 26 and 31). The owner's "drain the buffers to zero" (~15:3xZ on
  09-19) opens a fifth context at 11%, and the 09-16 retrospective's IO-admission cure, a
  pending-graduations row since 2026-09-14 (`56f42807e`, line 134), lands in it as `f6ce4d0c3`
  (16:06Z).
- **2026-09-21 09:24Z.** The owner's aside, labelled "not to be given undue weight": "any
  context measuring mechanism or workflow that causes the agent to stop rather than to work more
  efficiently is an antipattern". The same day it is registered as doctrine row O1, "against
  PDR-063's triggers", to "ride its own lane with the owner's word recorded" (continuity record
  line 940). O1 is in no queue: `pending-graduations.md`
  does not contain it (grep at 11:5xZ).
- **2026-09-24 12:2xZ.** The owner rules: the two 2026-08-03 admissions are retired.
  **13:40:05Z** the Director's verdict for this estate, relayed in comms `6161e95d`: "Landing it
  in a fresh session past the PDR-052 line is right". The seat adds: "That intake runs in a fresh session
  of this seat". _Owner word one._ The ruling is written in no queue row
  (`pending-graduations.md` at 11:3xZ: its one `testing-strategy` row is the 09-16 cure's; the
  napkin at 12:0xZ carries neither the intake nor K4).
- **~15:33Z, ~16:31Z, ~18:35Z.** Three owner cards, each on a Director card offering a fresh
  session or continuation: "Marten continues past the line" (batch one), "Marten takes it past
  the line" (the test-doctrine intake), "Marten continues past its handover point" (continuity
  record lines 333, 463 to 464, 498 to 503). The second card is the override clause of
  `directive-file-context-budget.md` §"Owner Direction Beats Plan, Not Standing Rules",
  exercised by word. Of the first card the seat recorded that it "covers this intake and not a
  further unit, so the seat keeps measuring".
- **17:1xZ to 17:21:13Z.** Two reviews find the intake not landable (the seat's record, A8;
  their times are not otherwise verified); it is committed as `d62e56e27`, "the joint text
  merged three-way (not yet landable)": eight files, +212/−200, the ruling's two removals
  inside it; it now waits on K4, a cure set.
- **2026-09-25 00:25Z to 00:28Z.** At rest at about 68%; a compaction; the heartbeats read
  "resumed after compaction at 10%" from 00:27:59Z (the continuity record says 00:35Z). The
  resume runs under the 18:35Z batch-four word. **00:58Z to 04:11Z** five pull requests land
  (206 to 210). The ruling is not touched: under the seat's record it is "inside the intake,
  which waits on K4".
- **04:15Z.** At rest at 61.8%, "past peak", with batch-four items J2 and J3 owed (continuity
  record lines 353 to 356; the 04:15Z handover record), the resume trigger written as the
  owner's word. **101 heartbeats** "at rest", 04:15:23Z to 10:34:13Z. **10:35:48Z** stopped at
  the owner's word; **10:42Z** "Create a handoff record, another seat will pick up"; **10:50Z**
  the record.
- **~11:00Z.** The owner, asked by this seat: land the retirement now, alone, ahead of K4
  (`777320b2`, 11:06:26Z). This seat routed its execution "through the Director" to a lane
  whose holder had stopped at 10:35Z and whose claims had no adopter. _Owner word two._
- **11:26:10Z.** Myrtle turns Canopy starts the
  owner-launched dedicated consolidation, ranked by the owner above the due fold.
- **~11:3xZ.** The owner, via the Director, mirrored by Myrtle as `82881b7d`: Myrtle takes the
  exchange seat after the consolidation. _Owner word three._ Myrtle's list for that seat,
  inherited from the 10:50Z record, does not include the ruling; this seat sent it
  (`dc7c14c0`, 11:43:19Z).
- **11:31Z.** `origin/engraph` at `1a4450a69` still carries both passages:
  `testing-strategy.md` lines 124 to 141 and `test-immediate-fails.md` item 14 (lines 85 to 96).

Volume, recomputed at 11:40Z: 42 pull requests created since 2026-09-21, 41 merged, one open
(#187, the fold).

## The named mechanism

**An owner ruling on doctrine that is recorded outside the queue waits for the owner to repeat
it.** Two instances and one control; a candidate, not a law.

The queue is `pending-graduations.md`. It is what a consolidation's directive pass drains, and
the dedicated consolidation's launch prompt defines done as that queue empty. The control: the
IO-admission cure, a row since 2026-09-14, landed at the 09-19 drain after an owner word that
named the drain, not the cure. The instances: the 2026-09-24 test ruling, recorded in a comms
event, then inside an eight-file branch, then in a chat, then in another event, and never in
the queue, has needed three owner words naming it and is unlanded; O1, recorded as a doctrine
row in the exchange channel and told to "ride its own lane", has been applied by hand instead,
three cards in three hours, and the lane it rides reached the trigger O1 retires and rested for
six hours.

The fresh session the ruling was sent to did arrive, at 00:28Z, at 10%. The ruling still did not
move, because by then it had been bundled: card two named "the test-doctrine intake" as the
unit, the seat took the test doctrine as bytes (PDR-142's unit is the file), and
the ruling's two removals became part of a 412-line three-way merge that two reviews rejected.
From that moment the ruling waited on K4.
`ship-independent-coordinate-dependent` names this case and did not fire; on this seat's reading
of the 10:50Z record (A8, "the test-doctrine intake's cure list"), the intake was one thing, so
there was no bundling moment at which the rule could bite.

## Causal stack

1. **Technical root.** Neither ruling had a queue row. The estate's landing route for doctrine
   edits exists and reads the queue; a ruling recorded anywhere else (a relay event, a branch, a
   channel row "riding its own lane") competes with that lane's other work, and the drain does
   not read it (the drain reads the queue and the buffers; neither carries this ruling, checked
   above). `directive-file-context-budget.md` already says "queue the directive work for a fresh
   session"; in practice the ruling went to "a fresh session of this seat" through a handoff
   opener, which is the same rule's other option, and the fresh session that came had a newer
   owner word to serve.
2. **Process root.** The ruling was carried inside the intake, so its release became the
   intake's release. The card's wording set the unit and the
   bytes-first framing kept it. O1, meanwhile, rode a lane whose card order (batch two, batch
   four, the K Core) did not include it, so a Core amendment carrying the owner's word sat behind
   batch work for four days while the seats hit the trigger it retires.
3. **Meta root.** At the 04:15Z gate doctrine pointed three ways: PDR-063's pause vocabulary
   permits "the owner's word" as a resume trigger (line 419); PDR-063's ruling 3, the clause for a
   measured trigger with the owner absent, defaults to retirement (line 332); and
   `confident-seats-proceed-and-report` says hold only what an answer gates, never the whole
   lane. O1 is the owner's word on which applies, and O1 had not landed. So the seat chose the
   pause, and the owner, who launches the seats and holds the gate's override, had to stop it,
   hand the lane over and re-make the ruling. This is the 2026-09-16 retrospective's meta root,
   "the owner is the balancing loop for purpose", one level down: in every instance above, the
   actor who moved an unqueued ruling was the one who made it. The next "why" is the operating
   model (seats are owner-launched), and the stack stops there.

## Counterfactuals

- **Same estate, queued against unqueued.** The IO cure, queued 09-14, landed 09-19 at the drain,
  on an owner word about the drain. The test ruling, unqueued, is unlanded after three owner
  words about the ruling. One pair; the control landed through a consolidation that itself
  carded the owner twice on the way (09-17, 09-19).
- **The fresh session that came.** At 00:28Z, at 10%, the ruling was a short landing (this seat's estimate: under an hour).
  It was on no list the seat read: the owed list in its own record names J2, J3, C7, PR 205's
  follow-ups, the tracked-listing consolidation and the J18 follow-ups (continuity lines 353 to
  356).
- **The rest.** 04:15Z to 10:34Z: six hours nineteen minutes, 38% of the context window unused,
  two batch-four items owed, and the fold and the ruling open. The segment after the 00:28Z compaction landed five pull requests in about three and a
  half hours; a comparable quality measure for post-compaction work (reverts, red merges) was not
  found, and reviewed rounds are not comparable (`review-cost-ledger.md` row #185 prices
  unreviewed pushes at 0).

## Honest credit

Marten mends Shadow's tenure landed eighteen pull requests (191, 192, 194, 195, 197 to 210),
most overnight and unattended. The Codex lane ended #184's long review loop (its
rounds are the ledger's, not re-read here) by stating the probe's threat model, and has landed
1b's slices (188, 190, 196); #193 cured a watcher hot loop. Forty-one of forty-two pull requests
since 09-21 merged. Every hold in this record named its condition in writing, which is why it could be
counted. And the owner launched the consolidation that the 09-24 retrospective's proposals were
waiting for. None of this excuses the price: one ruling, three owner words, zero landings.

## Proposals

Each carries its warrant, its falsifier and its PDR-130 lane.

1. **An owner ruling on doctrine gets its pending-graduations row when it is relayed, with the
   executor "any seat below 30%", written by whoever records the ruling.** This is the delta over
   `directive-file-context-budget.md` §The Rule, which already says "queue the directive work for
   a fresh session" but is read as this seat's next session and a handoff opener; the clause
   belongs in §The Rule, and it covers Core PDR clauses like O1 as well as directive files.
   _Warrant:_ the two instances and the control above. _Prediction:_ no doctrine ruling needs a
   second owner word to land. _Falsifier:_ the next ruling registered as a row still waits past
   the next directive pass, or the row route adds more than a day over a direct landing. _Lane:_
   fast (one clause in the rule; the relay habit).
   **Owed, not proposed, in order:**

- **Land O1.** Registered 2026-09-21, unqueued since, and the owner's word on the 04:15Z gate.
  Under proposal 1 it gets its row now. Its landing design is the landing seat's: PDR-063's pause
  vocabulary keeps "the owner's word" as a valid trigger (the owner used it at 10:42Z); what O1
  adds is that rest with owner-directed work remaining and window capacity left is an
  action-moment surfaced to the owner, not a default. Warrant for the design: the aside, three
  cards in three hours, the 04:15Z rest, and the consolidation's two cards of 09-17 and 09-19.
- **Land the test retirement.** The owner decided it twice; its executor is now Myrtle, after
  the consolidation; sent to Myrtle as `dc7c14c0`.
- **Record the end state.** `777320b2` assigns it to whoever takes the exchange seat.

**Open hazard:** PR G, the `gh` write guard, uncommitted in `oce-wt-gh-write-guard`, whose
matcher fails open past the hook timeout while this host's default `gh` credential is the
owner's; it is in Myrtle's inherited list. **Structural note:** landed is not live. Seats on the
coordination branch run without engraph's changes since 09-24 11:04Z until the fold (#187, due,
ranked by the owner below the consolidation).

## Free-play harvest (associations, not findings)

- Kept: a ruling outside the queue is a letter addressed to an office with no one in it. The
  letter is not lost; it never arrives.
- Kept: O1 is the rule that would have ended the carding, and it was the one row told to ride a
  lane instead of the queue. The cure for the gate was filed where the gate could not find it.
- Discarded, visibly: "compaction is sleep and the resting seat had insomnia" (carries nothing).

## Metacognition

What this seat got wrong before this record, in order, so the next reader knows where to look:

- It reported every verifiable finding in its handoff analysis. The owner: some matters, some is
  noise. The test now is "what is lost, or who is misled, if this is ignored".
- It put four questions to the owner, two of which the decision lenses could settle and two of
  which named no decision and no impact.
- It framed the exchange from the 09-21 continuity text; the owner corrected the frame.
- Its first draft wrote "no tracked record carried that end state" with the disproof on screen,
  over-worded its mechanism, and carried four wrong numbers or times. The first review caught
  them.
- Its pause record then accepted that review's verdict that "existing doctrine already states
  the cure" without reading the cited rules' preconditions, said "no one is assigned to open a
  fresh session" while one had opened at 00:28Z, and implied the 09-16 cure was still held when
  it had landed on 09-19.
- Its second draft wrote that the IO cure landed "with no second owner word" (it landed after
  the owner's "drain to zero"), that the owner's preference "had only ever been expressed as
  one-offs" (O1 was registered on 09-21), that consolidations "reliably hold a sub-30% context"
  (51% and 32.4%), that PDR-052 has an override clause (the rule file has it), and that the owner
  is "the only actor who produces seats" (a compaction produced the 10% context). The second
  review caught them, with three wrong citations.
- At 11:06Z it routed the ruling's execution "through the Director" to a lane whose holder had
  stopped: the record's own mechanism, enacted by its author twenty-five minutes before naming
  it.

The two reviews' catches cluster in one class: a negative or universal claim, a number derived in
the head, or a rule cited by name for a case outside its precondition. Naming the class in the
first draft's metacognition did not stop the second draft producing more of it. The structural
cure this seat applied for the third draft: every sentence containing "no", "never", "only",
"every" or "reliably" carries its check beside it or loses the word.

## Limits

Card texts are as the continuity record relays them. The
Director's messages are native and invisible to this seat; `82881b7d` is Myrtle's mirror. Comms
counts are from this machine's primary checkout. The 17:1xZ review times are the seat's record's.
This seat's own context figure could not be read: `session-metadata` has no window size
registered for `claude-fable-5-1`.
