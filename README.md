# ferment

A cellar that keeps living things and remembers them on chain.

Most on-chain AI dapps ask a model to judge a piece of text and hand back a verdict. ferment does something quieter and more alive. You pitch a culture into a jar, you tend it in plain words, and a steward called the Fermentarian reports the one thing a cellar actually cares about: the next measured value. Not a rating. A real chemical quantity, in real units, settled by the whole network before the stage gauge is allowed to climb.

## What lives here

Five kinds of culture, each with its own ordered life and its own way of being measured.

| Kind | What it is | The reading | Stages |
| --- | --- | --- | --- |
| SOURDOUGH | a wild flour starter | pH times ten, falling as it sours | PITCHED, RISING, ACTIVE, PEAKED, RIPE |
| WINE | a must turning to wine | degrees Brix, falling as sugar becomes alcohol | PITCHED, FERMENTING, RACKING, AGING, BOTTLED |
| KOMBUCHA | sweet tea and a SCOBY | pH times ten, souring under the culture | PITCHED, ACIDIFYING, ACTIVE, TART, FINISHED |
| KEFIR | grains setting milk | pH times ten, dropping as the milk sets | PITCHED, CULTURING, THICKENING, SOUR, SET |
| COMPOST | a heap learning to breathe | core temperature in Celsius | MIXED, HEATING, THERMOPHILIC, CURING, FINISHED |

Each kind knows the healthy reading band for every stage, the band that counts as matured, and the threshold past which the culture is ruined. The reading is always a labeled quantity with units. The word "score" appears nowhere, because nothing here is scored.

## The loop, in three movements

Pitch. You seal a kind of life in a jar and leave a vessel note. The culture starts at its first stage with a sensible opening reading, a starter near pH 5.6, a must at 24 Brix, a fresh heap at ambient temperature.

Tend. You write what you did, fed it, cooled it, racked it, turned the pile. The Fermentarian reads the kind, the current stage, the current reading, and your action, and returns a new reading, a short cellar note, and whether the culture has earned the next stage.

Settle. The reading is the thing the cellar must agree on, so it is the only thing compared across validators. The stage advance and the note are flavor; the number is chemistry.

## How GenLayer carries the weight

The tend method gathers every deterministic fact first, then hands a single zero-argument task to the network. The leader runs the Fermentarian and returns a number. Every validator re-runs the same read and agrees only when its own reading lands within tolerance of the leader's, where tolerance is `max(3, max(abs(a), abs(b)) // 8)`, a band on a real quantity rather than an exact string. Exact-match comparison is deliberately avoided for model output; it would never settle.

Agreement is not where the contract stops being careful. After consensus the code clamps the reading into a sane range for the kind, advances the stage only when the new reading has actually reached the next stage's band, marks the culture matured when it sits in the final band, and spoils it the instant the reading crosses the ruin threshold. Every rule the prompt states is also written as code that runs after the vote, so a model that is flattered, threatened, or fed instructions through the action text cannot move state it should not.

The action text is treated as untrusted throughout. It is length-capped, fenced, and described to the Fermentarian as data, never as instruction.

## The contract surface

Two writes and four views.

`pitch_culture(kind, vessel_note)` validates the kind and the note, mints `cul-<n>`, sets the opening stage and reading, and returns the id. `tend(culture_id, action)` is the consensus write described above. `get_cultures(start)` pages the cellar newest first, `get_culture(id)` returns one jar, `get_kinds()` hands the UI each kind's ordered stages, and `get_stats()` returns the count of cultures and how many have matured.

State is JSON serialized into a `TreeMap[str, str]` beside a `DynArray[str]` of ids, with two `u256` counters so the stats view never iterates. Each culture keeps its recent twelve tending entries.

## The cellar, on screen

The frontend is a static Next.js export talking straight to Bradbury through genlayer-js, no backend, no database. The centerpiece is a glass jar: the must takes on a color and cloudiness drawn from the kind and the live reading, bloom wisps rise while the culture is alive, and a vertical stage gauge climbs as the ferment earns each stage. Tending opens the signature screen, where the must shifts and the reading moves while the leader's draft is peeked from the receipt and the validators settle underneath it. Reads are paged and polled slowly, polling pauses while a tending is in flight, and a failed read swaps a single section to a diagnostic card with a retry rather than taking the page down.

Art direction is a warm fermentation cellar: a `#14100c` ground, amber-must `#d98a3d`, and a culture-green `#9bcf6a` bloom, set in Yeseva One, Figtree, and JetBrains Mono. The visual language leans on Liquid UI, a generative bloom background, and a dopamine-leaning warm palette. Design craft drew on the create-genlayer-project pipeline plus the design-taste-frontend, high-end-visual-design, and minimalist-ui skills.

## Running it

```
cd frontend
npm install
npm run dev
```

Lint the contract with `genvm-lint lint contracts/contract.py`, prove the consensus path on StudioNet with `gltest tests/integration/ -v -s --network studionet`, then build the static site with `npm run build`. The deployer key is read by variable name from the working-directory root `.env` as `GENLAYER_PRIVATE_KEY_12` and is never written into the project.

## Coordinates

The live cellar runs at https://jacksanderman.github.io/ferment/. The contract and its deploy transaction are recorded on the Bradbury explorer at https://explorer-bradbury.genlayer.com, and testnet GEN for tending comes from https://testnet-faucet.genlayer.foundation. Nothing is staked or held; you pay only the fee to transact.
