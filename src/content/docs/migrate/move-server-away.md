---
title: "Move This Server Away"
description: "Prepare the old server for a move: back every website up fresh, prove the copies where the new server reads them, and switch at the end."
lastUpdated: 2026-12-12
---

**Migrate › Move this server away** runs on the **old** server, before the new server brings its websites with [Move a server here](/migrate/move-server-here/). It backs every website up fresh, then KiwiPanel itself (owners, plans, database passwords, certificates), and waits until every copy is read back and proven where the new server will read it.

Without this step the new server can still move the websites, but only from the last backups the old server sent, and whatever changed since is lost.

## What you need

- **This server's backup key file** (`kiwipanel-backup-key-….txt`). The new server opens every copy with it. Keep it off this server. If it is lost, make a new key first (**Backups › Off-server copies**, or `kiwipanel offsite backup-key --replace` as root): the move's backups are then encrypted to the new key.
- A way for the new server to read the copies, one of:
  - **A place both servers can reach**: an active place on **Backups › Off-server copies**, with encryption on;
  - **Directly to the new server (no storage needed)**: see [Direct move](/migrate/direct-move/).
- Room on the disk for the backups. The review says how much each website needs and refuses a move that cannot fit.

## Quick start

1. Open **Migrate › Move this server away**.
2. Choose **A place both servers can reach** or **Directly to the new server (no storage needed)**.
3. Leave **Keep the websites online during the copy, and hold them only when you switch** ticked, unless you want every WordPress website paused from the start.
4. For a place, choose it (or **Every active place**).
5. Press **Review the websites**. Untick a website to leave it out; its size and what happens to it are shown.
6. Type `MOVE` and press **Start**.
7. When the page says the copies are ready, go to the new server and run **Migrate › Move a server here**. The page shows the next step at each stage.

## What Start does

For each ticked website:

1. **WordPress websites** are put in maintenance when the move holds them (visitors, wp-admin and WP-Cron get 503), then backed up at once.
2. **Other PHP websites and proxy websites** are backed up but not held: anything they write after their backup does not move. **Static websites** are backed up.

Then it takes KiwiPanel's own copy and runs a copy to the place that reads every copy back. It ends when every copy is proven, and shows what to do on the new server.

Running it again takes the backups again. One move runs at a time, and not beside a move into this server.

A held website's KiwiPanel cron jobs stop with its hold, and come back if you end the move. Cron jobs set up outside KiwiPanel, and queue workers, keep running. Cron jobs come with v0.9.52.

## Keep the websites online, and switch at the end

With the box ticked (the default), nothing is held during the copy:

1. Start backs every website up while it keeps serving.
2. The new server imports each website and keeps it closed behind a password prompt: **Imported, closed until the switch**.
3. When the new server says every website is imported, press **Switch now** here. Each WordPress website is held (503) while its last changes are copied, which takes minutes, not hours. The new server applies them and opens each website by itself.
4. Point DNS to the new server, then **End the move** here.

- **Estimate the switch** measures what Switch now would copy, without holding anything, so you know how long the websites would be held.
- **Switch now again** retries the websites whose last changes could not be made; each says why.
- **Cancel the switch** lets the held websites serve here again. A website whose last changes already reached the new server may be open there too: until DNS decides, visitors can reach either. The move stays copied, and Switch now can be pressed again later.

Files and databases changed after the copy move with the switch; settings changed here after the copy (PHP settings, rewrite rules) do not. Untick the box to hold every WordPress website from the start, so nothing changes after its backup.

## While the websites are held

The page shows **N websites are paused for the move**. A held WordPress website stays in maintenance until you end the move: after DNS points to the new server and you no longer need this one, or to cancel. KiwiPanel's own jobs that would use maintenance (a WordPress update, for example) refuse a website the move holds.

## End the move

**End the move** takes every website this move paused out of maintenance, and this server keeps serving.

- With a place, the copies stay there. Delete them once you no longer need them.
- With a direct move, the new server's access and the move's copies here are removed too, and an import still running there stops.

Press **Prepare again** to start over.

## From the command line

As root on the old server:

```bash
kiwipanel migrate prepare-move                    # review, ask, then prepare
kiwipanel migrate prepare-move --online           # keep the websites serving; hold them only at --switch
kiwipanel migrate prepare-move --estimate         # measure what --switch would copy
kiwipanel migrate prepare-move --switch           # hold each website and make its last changes
kiwipanel migrate prepare-move --cancel-switch    # end the switch's holds; the move stays copied
kiwipanel migrate prepare-move --status           # what this move holds and has proven
kiwipanel migrate prepare-move --cancel           # end the move
```

Without `--online` the command holds every WordPress website from the start (the page's box is ticked by default). Other flags: `--place pl-…` (the place the new server reads; without it every active place must prove the copies), `--only <domains>`, `--yes` (do not ask), `--wait` (how long to wait for the proof, 6 hours by default). The direct move's flags are on [Direct move](/migrate/direct-move/#from-the-command-line).

## Who can do this

Only the root administrator reviews, starts, switches and ends a move. Other administrators see the page and which websites are held.

## Troubleshooting

| You see | What to do |
|---|---|
| "find this server's backup key file first" | Find it, or make a new key (see above) before you start. |
| "not enough disk space …" | Free space, or leave large websites out and move them in a second run. |
| "these websites cannot be held now" | Each is named with its reason. Fix it, or untick it. |
| "a move from another server is running here" | Let **Migrate › Move a server here** end first. |
| "a cancel is still taking the websites out of maintenance" | Wait a minute, then start again. |
| The copies are never proven | Open **Backups › Off-server copies**: the place's state says why (login, space, network). The move waits up to 6 hours. |
| "the move's copies are not ready yet" at Switch now | Wait until the page says the copies are ready. |
| A website stays at 503 after the move | It is still held. **End the move** brings it back. |

## Related

- [Move a server here](/migrate/move-server-here/)
- [Direct move](/migrate/direct-move/)
- [Backups and restore](/features/backup-restore/)
