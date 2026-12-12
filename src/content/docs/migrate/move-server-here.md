---
title: "Move a Server Here"
description: "Bring another KiwiPanel server's owners, plans and websites to this server, from its backups at a place or directly over SSH."
lastUpdated: 2026-12-12
---

**Migrate › Move a server here** runs on the **new** server. It reads the old KiwiPanel server's backups with its backup key file and brings its owners (with their logins), their plans and every website you leave ticked, then writes a report.

It works when the old server is switched off, sold or compromised: it then reads the backups the old server already sent to a place. If the old server still runs, first run [Move this server away](/migrate/move-server-away/) on it, so every website is backed up fresh just before the move.

## What you need

- KiwiPanel on this server, at the old server's version or newer.
- **The old server's backup key file** (not this server's). It is never kept here.
- A way to read the old server's copies, one of:
  - one of this server's places that reaches the same storage;
  - the place's details and login, typed for this move (a login that can only read is enough). The panel keeps a typed place in memory while the move runs and never saves it;
  - the old server itself, for a [direct move](/migrate/direct-move/).
- The PHP versions the old websites use, installed (see [Applications](/settings/applications/)).
- The panel opened over HTTPS (port 8443 or the panel's address).

## Quick start

1. Open **Migrate › Move a server here**.
2. **1. Where the old server's backups are**: choose a place, **Another place: type its details (never saved)**, or **A KiwiPanel server, directly (no storage needed)**.
3. **2. The old server's backup key file**: choose the file.
4. **3. The old server**: press **Find the old server** and pick it in the list. For a direct move, paste the connection code instead and press **Check the code**.
5. Press **Review the move** and read it. It takes 10 to 60 seconds and changes nothing.
6. Type `MOVE` and press **Start**.
7. When the page says **Done**, follow **To finish the move**.

## Find the old server

**Find the old server** lists every KiwiPanel server that keeps its backups at the place, with the folder it is in. It looks in the place's own folder, at the top of the bucket and in the folders just below them. With the key file chosen, each server says whether your key file opens its copies.

- The old server's backups are deeper in the storage: open **The old server's backups are deeper in the storage?** and give the folder.
- This server's own folder is shown but cannot be picked: that is not a move.
- To type the old server's ID (`srv-…`, shown on its **Backups › Off-server copies** page), open **Type its ID instead**.

## Owners and plans

By default the old owners come with their websites:

- Each owner becomes a client here, with the old password hash, so the owner logs in with the old password. A username that already exists here is never touched.
- The old server's **Admin** plan is this server's **Admin** plan. A plan whose name exists here is that plan, with this server's limits. Any other plan is created with the old name and limits.
- An old administrator who owned websites becomes a client here. Old administrators without websites do not come.

**Owners that already lived here**: a website whose owner's username already exists here waits. Tick that owner in the review to give it its websites.

### Put every website under one client

Under **Advanced**, choose **Put every website under one client here** and pick the client. Then no account or plan of the old server is made, and each website is read from its own backups, so it works even when the old server's KiwiPanel copy is missing or older than some websites. Databases get new names and passwords: WordPress is pointed at its new database, other applications need their configuration changed by you.

## The review

The review shows:

- **Owners and plans**: what is made, kept or left out.
- **Websites**: each with what happens (**To import**, **Imported earlier**, **Already here**, **Skipped**, **Waits**) and the size of its copy. Untick a website to leave it out.
- What each imported website carries: its databases (old names and passwords when they come out the same here), its certificate (checked again before it is installed: it must cover the domain and stay valid a week more), its automatic backups.
- Warnings: a client whose plan has no room for the websites it would get, a disk without room, an existing account whose email differs from the old owner's, and what no move carries.

A website is skipped, never changed, when:

- a website here already has its domain, or one of its other domains;
- a website with that domain is in **Websites › Recently deleted**: restore it there, or delete it permanently there, then review again;
- its PHP version is not installed here;
- the place holds no copy of it (the old server never backed it up, or never sent it there);
- it was imported by this move before.

A move from a newer KiwiPanel is refused before anything is made: update KiwiPanel here first. One move takes at most 400 websites; move more in parts.

## While it runs

Start makes the owners and plans first. Then the websites come one at a time: each is downloaded only when there is room for it, and imported as soon as it is here, through the same import as [Import a website](/migrate/import-website/#what-happens-during-an-import). The table shows each website's state and the download's progress.

- A website whose import fails is removed whole, and the others go on.
- Each download waits until the import before it no longer needs the room. A full disk stops the move: free space, then run it again.
- **Stop importing** ends the website being imported (or removes it whole) and starts no other. Websites already imported stay. It does not touch the old server: end the move there yourself.
- **Waiting for the key**: this server's agent restarted and dropped the key, or the place refused the reads (a login that stopped working, for example). Fix the cause, then choose the key file and press **Give the key**. After a panel restart, a typed place must be typed again.

Running the move again later skips what was imported and brings the rest.

### A move kept online until the switch

When the old server prepared the move with its websites kept online, each website here is imported and then stays closed behind KiwiPanel's password: **Imported, closed until the switch**. Press **Switch now** on the old server (see [The switch](/migrate/move-server-away/#keep-the-websites-online-and-switch-at-the-end)). This server then applies each website's last changes and opens it.

- **Try them again**: fetches the websites that failed, before the switch. A failed website whose domain now has a website here must be deleted first.
- **Open without its final changes**: opens one website as its first copy left it. What changed on the old server after that copy (posts, orders, uploads) is lost. Use it only when the old server is gone or will never switch.

## Finish the move

When the page says **Done**, it lists:

1. Point DNS to this server for each imported website.
2. Certificates: a carried certificate renews by itself once DNS points here. Issue the others on each website's **SSL** tab.
3. On the old server: **Migrate › Move this server away › End the move**, after DNS points here. Its paused websites come back there.
4. Keep the old server's backup key file until you delete its copies. This server's own backups use this server's key. To use the old key here too, run `kiwipanel offsite backup-key --use FILE` as root; the move never changes this server's key.
5. A website's KiwiPanel cron jobs came with it, turned off. Turn each on, on its **Cron jobs** tab, once the old server's copy of the job is off, or it runs twice. Cron jobs come with v0.9.52.

A WordPress website that the old server held in maintenance arrives here open.

**The last move's report** (folded at the bottom of the page) writes what came, what did not and what to do next. Press **Write the report**, then **Download** to keep it.

## A compromised old server

Under **Advanced**, tick **The old server may have been compromised**. Then no login, database password or certificate comes: every client the move makes has no usable password (set one on **Users**), databases get new passwords and certificates are issued here again. The report also says to change the place's login, which the old server held.

## From the command line

The same move runs as root on the new server. Each command reads the place with `--place <pl-…>`, `--server <srv-…>` and `--key-file <file>` (or `--key-file -` to paste the key). Use `--place-file <file>` for a place this server never saved (a JSON file of its details, readable by its owner only), `--line 'kiwimove://…'` for a direct move, and `--prefix` for a deeper folder.

```bash
kiwipanel migrate inspect  --place pl-… --server srv-… --key-file -          # what a move would carry; changes nothing
kiwipanel migrate owners   --place pl-… --server srv-… --key-file - --apply  # plans and owners
kiwipanel migrate websites --place pl-… --server srv-… --key-file - --apply  # the websites
kiwipanel migrate finish   --place pl-… --server srv-…                       # the report
```

Without `--apply`, `owners` and `websites` only show what would happen. `websites` also takes `--only <domains>`, `--owner <client>` (every website under one client), `--allow-owner <username>` (an owner that already lived here), `--compromised` and `--retry-failed`. Stopping the command stops following the move, not the move: the page shows it too.

## Who can do this

Only the root administrator plans, starts or stops a move. Other administrators see its state on the page and on **Migrate › Overview**.

## Troubleshooting

| You see | What to do |
|---|---|
| The old server is not in the list | Check the place, or give a deeper folder under **The old server's backups are deeper in the storage?**. |
| The list says its copies are made for another key | Choose the old server's key file whose name ends in the characters shown. |
| The list says its copies are not encrypted | A move reads only encrypted copies. If the old server still runs, turn encryption on there and let it copy again. |
| "the old server ran a newer KiwiPanel …" | Update KiwiPanel on this server (**Updates › KiwiPanel Updates**), then review again. |
| A website "Waits" | Its owner already lives here: tick that owner in the review. |
| A website "not part of this move" (direct move) | It was not ticked on the old server, or its backup failed there. Press **Prepare again** there with it ticked, then review again here. |
| "Plan room: …" in the review | Raise that client's plan on **Users › Plans**, or untick some websites: the others would fail at their import. |
| "The move stops: the disk is full" | Free disk space here, then review and start again: imported websites are skipped. |
| A website failed | Read its **Details**. Run the move again once fixed, or use **Try them again** while the move waits for its switch. |

## Related

- [Migrate](/migrate/)
- [Move this server away](/migrate/move-server-away/)
- [Direct move](/migrate/direct-move/)
- [Import a website](/migrate/import-website/)
