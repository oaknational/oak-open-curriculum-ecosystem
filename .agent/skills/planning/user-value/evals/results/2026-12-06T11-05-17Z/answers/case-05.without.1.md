I couldn't find the interview notes. The working directory is empty, so the structure below has no findings in it yet. Every cell is a placeholder to fill from the notes. If you share the notes, I'll code them into it.

## Journey structure: appointments and transport

### 1. Two lanes in one view, not two separate maps

Use one set of stages for both routes, with a lane for each route. Where the routes diverge, show it as a branch. This lets you see where carers do extra work. Separate maps would hide that.

| Stage | Self-booker lane | Carer lane |
|---|---|---|
| **0. Trigger** | Notices need / receives referral | Notices need *for someone else*, or is told by them or a professional |
| **1. Gather info** | Own details, availability | ⚠ Carer-only: gets the patient's details, consent, the patient's availability *and* their own |
| **2. Book appointment** | Books directly | Books on someone's behalf (identity checks, authority to act) |
| **3. Arrange transport** | Books transport for self, if needed | Books transport for the patient, sometimes for themselves too (escort) |
| **4. Sync the two bookings** | Matches the transport time to the appointment | Matches transport, appointment *and* the carer's own schedule |
| **5. Pre-appointment** | Reminders, changes | Passes on reminders, handles changes for two people |
| **6. Travel and arrival** | *Transport provider (fixed)* | *Transport provider (fixed)* plus a handover at arrival |
| **7. Appointment** | Attends | Attends with the patient or waits |
| **8. Return and follow-up** | Return transport, next booking | Return transport, gives the outcome to the patient or family, rebooks |

Change these stage names to fit what the notes actually show. Keep the stages shared across both lanes so the comparison stays honest.

### 2. Rows for each stage, built from actions only

There are no reliable emotional reports, so I've left out the emotion curve. These rows use only what was observed:

- **Actions:** what the person did
- **Channels and touchpoints:** phone, web, letter, the transport provider's line
- **Actors:** who was involved, which matters most in the carer lane
- **Observed friction signals:** these replace emotion and are things you can see:
  - repeated attempts or calls
  - workarounds (notes, spreadsheets, calling someone else)
  - handoffs between people or organisations
  - waiting or delays, recorded as reported
  - errors, rework, abandoned bookings
  - information re-entered or repeated
- **Evidence count:** how many participants showed this, for example "carer 4/5" or "self 2/7"
- **Quotes or observation refs:** a participant ID and note reference for each claim

If a participant states something emotional explicitly ("I was furious"), record it as a quote. Don't plot it as a curve.

### 3. The transport provider as a fixed boundary

Shade stage 6, and the provider's parts of stages 3 and 8, as **outside our control**. Record the friction there so the map stays accurate. Put any opportunities on our side of the boundary:

- what we tell people before they contact the provider (timings, what to have ready)
- how appointment times allow for transport windows, such as buffers and slot choices
- whether we pass on details, so carers don't re-enter them
- what happens at our end when transport is late, such as rescheduling rules or reception handling

Tag each opportunity as **Ours** or **Provider (fixed, document only)**.

### 4. Evidence rules for 12 interviews

- Report counts, not percentages. With about 12 people split across two routes, "60%" overstates how much the numbers can tell you.
- Mark a pattern **strong** if most people in that lane showed it, **emerging** for 2–3, and **single** for 1. Don't drop the single cases, because they often show edge cases like a carer for more than one person.
- Record participants whose route doesn't fit either lane, such as a person booking for themselves with informal help. Don't force them into a lane.
- Mark stages that no one was observed doing as **gaps**, not as "no issues".

### 5. Output layout

1. Header: the shared stages
2. Self-booker lane: the rows above
3. Carer lane: the same rows, with carer-only steps marked ⚠
4. The provider boundary band shaded across stages 3, 6 and 8
5. Bottom row: opportunities, each tagged Ours or Provider, with the participant IDs that support it

If you send the 12 interview notes, I'll code each one into this structure. I'll start by checking whether the two routes really share these stages.
