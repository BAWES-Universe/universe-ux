# Orbit review lessons

**Revision 1 · 15 December 2026 · exported by the Claude seat under universe-ux #76 (item P7, batch 5). Label: `imported from Claude notes`.**
**Single source, historical.** Each fact comes from one Claude working note written between September and December 2026. The notes cite PR numbers and test counts that this export did not re-read on GitHub. Check the code and the repo before relying on one, and say what you checked. Nothing here is an approval, a decision or a release record.

**Historical recipes (dated September to December 2026).** The commands, reruns and workarounds below were written for the repositories and tools of that time. Before you run anything, check the repository manifest, the current workflow files and your own permissions. Do not rerun a recipe on trust. The current review checks are in [the guide, section 6](../how-we-work.md#6-checks). The release order (Orbit first, then the game) is in [the guide, section 3, step 7](../how-we-work.md#3-the-pipeline).

Traps found while reading Orbit changes about computer jobs, billing, wake and take-over in late November 2026 (mainly the "pause during take-over" PR). Written for whoever reads the next Orbit PR. The code may have moved since, so use each point as a **question to ask of the diff**, not as a fact about today's code.

## Time zones

Orbit's database columns are `timestamp without time zone`, and Prisma writes UTC. A raw `NOW()` in `$executeRaw` or `$queryRaw` writes the session's local time instead. A wake ticket, stop claim and wake beat once wrote `updated_at = NOW()`, and the code compared them with `Date.now()`. In a Kuwait-time database an abandoned wake was never taken over. The repo convention is `NOW() AT TIME ZONE 'UTC'`.

- In every Orbit read, search the diff for a bare `NOW()` in raw SQL and ask whether the column is compared with JavaScript time.
- Run the database suites in **both** UTC and a non-UTC zone: `ALTER DATABASE <db> SET timezone TO 'Asia/Kuwait'` on a fresh database, then jest with `TZ=Asia/Kuwait`.

## Transaction timeouts and locks

Proved on 26 Nov: with Prisma 7 and the pg adapter, a `$transaction(..., { timeout })` whose statement is blocked on a row lock keeps waiting past the timeout. Every lock it already holds, advisory locks included, stays held until the blocker lets go. Only then does JavaScript get `P2028`. The transaction has been rolled back by then, so retrying a `P2028` does not double-write.

- One global advisory lock (the pool meter lock) serves every metering step: renewing a room, settling or closing it, reserving a room, computer starts and computer model calls. A transaction that holds it and then waits on a computer row stalls metering for everyone.
- The pool in `lib/db.ts` has no `max`, so it is 10 connections, and long row waits use them up.
- A real take-over moves jobs to the person **before** the fence and the leader's stop. A test that holds the row while the jobs are still in the Brick's hands is not the real shape.
- For any change that waits on computer rows, ask what the waiter already holds. Prefer `FOR UPDATE NOWAIT` inside the transaction and a retry outside.

## Billing stretches and power operations

- A job's billed stretch keeps running through a take-over (it is reset to the take-over time and kept running) and while control is "returning". The renewal's awake look skips a job unless control is the Brick's. So nothing caps billing during a hand-back or a person's hold.
- A running job with a null stretch start means "not ready yet". Turn admission answers "starting" for it. Any code that nulls a stretch must restart it, or the job gets stuck.
- The sweep re-stops every row in "stopping" on each pass, and each claim records a power-operation row even when the machine is already down. Never treat the latest op as "when the machine stopped".
- An ending that Orbit itself saw as an error is always given back in full. Turning an ending into "keep the job" can add billing.
- A change to the stop call also hits the readiness restarts, not only power operations.
- Nothing in the sweep stopped a row in the "broken" state at the time of the note (it stops only "stopping" rows, rests only idle "working" rows). A rejected wake could leave a full-rate machine running behind a broken row. The fix recorded: stop under the wake's own ticket in the wake's catch, and gate any re-wake.
- The sweep runs about every 60 seconds.

## Provider status words

The provider documents these instance states: provisioning, running, stopping, stopped, starting, restarting, updating, sleeping, waking, failed, deleting, deleted. Billing is full rate for starting, restarting, updating and stopping, and disk only for waking.

The provider's "awake" look serves **both** the renewal's awake check **and** every stop proof. So "stopping" must stay "not running": if it threw or came back unknown, starting a "stopping" row would throw a plain error and end the person's job failed. Undocumented words throw and warn; unknown never moves the awake proof, and exposure is bounded by the 60-minute computer wait on waiting jobs.

**Rule:** when you review a change to how "awake" is classified, trace all callers (renewal, stop proofs, wind-down), not only the one the finding names. A fix for one monitoring finding nearly broke starts through a shared helper.

## Abandoned wakes: what closes the class

The design reads on the abandoned-wake guard ended with four rules that were applied and mutation-checked:

1. A replaced start takes the replaced-final-write path (re-read, then loop or return), never a plain throw. A plain throw ends the job failed and writes "broken" over a replacement's waking row.
2. The "still mine" check is a fenced beat **write** (`updated_at = NOW() AT TIME ZONE 'UTC' WHERE epoch = mine AND machine IN waking, restoring`). It fails closed on a database error.
3. The provider's start call needs the same guard.
4. The abandoned-wake watch time must be at least the longest account call (132 s) plus the provider margin (60 s) minus the stale threshold (120 s). The note recommends 192 s, because a retried provider call can land up to 192 s after it was decided.

Later reads added: **count every machine-changing call**, including the image update, not only stop and start; check right after each machine-starting call and throw "wake replaced"; a stop that has no ticket or epoch bump (turn-off, delete, take-over leader stop) leaves the epoch equal to the start's ticket, so an epoch-equality guard skips it. A stop for a late wake is fenced by state and power op, not by epoch.

Backstop for any leak, **not verified live**: Brick instances are created with auto sleep on and a 900 s idle timeout.

**Lesson on tests:** a test that relies on a hook inside a step must assert that the hook ran. An early return on empty input makes it vacuous. Mutate every guard yourself and name which older test kills it.

## Sorting tools under headings

When a PR moves a tool under a heading, "tighten" by comparing the headings' **current settings** (Off, then Asks first, then Right away), not by heading order. Heading order is looks-up, makes-new, changes-things, deletes-or-sends, but a person's per-heading settings need not follow that order (for example "changes things" Off and "deletes or sends" set to Asks first). On an own App there is no per-tool setting, so moving a tool under an Off heading is the person's only way to turn one tool off. Code that tightens by heading order can move it out of the Off heading.

Also, in the game's tool gate, an unconfirmed tool is refused for non-managers ("needs review") while managers get an ask every time, and an Off heading holds for everyone. So "leave it unconfirmed" is a review gate, not a neutral fallback.
