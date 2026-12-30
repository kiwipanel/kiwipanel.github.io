---
title: "Migrate"
description: "Bring websites to this server from another KiwiPanel server or another panel, or move this server away, and pick the right page for it."
lastUpdated: 2026-12-30
---

The **Migrate** menu brings websites to this server from somewhere else: one website, a whole KiwiPanel server with its owners, or websites from another panel. It also prepares this server when it is the one being moved away.

Migrate only adds. A domain or a username that already exists on this server is never touched. To put this server's own backups back over a website, use **Backups › Restore** instead (see [Backups and restore](/features/backup-restore/)): that writes over what is here, and has Undo.

## Which page to use

Ask where the websites are now.

| Where the websites are | Page |
|---|---|
| One website, in another KiwiPanel server's off-server backups | [Migrate › Import a website](/migrate/import-website/) |
| A whole KiwiPanel server, and this is the new server | [Migrate › Move a server here](/migrate/move-server-here/) |
| A whole KiwiPanel server, and this is the old server | [Migrate › Move this server away](/migrate/move-server-away/) |
| A cPanel or DirectAdmin hosting account, aaPanel, CyberPanel, HestiaCP, FastPanel, CloudPanel, LarVPS, Virtualmin, WPTangToc OLS, or nginx or Apache set up by hand | [Migrate › From another panel](/migrate/other-panel/) |
| Plesk | Not yet: create the website here, upload its files with the file manager and import its database on its **Database** tab. Planned, see the [roadmap](/roadmap/). |

### From cPanel shared hosting

Sign in to cPanel on **From another panel** and KiwiPanel copies the account's websites and databases straight here. It needs no root login and no backup in the account, so a full hosting account works too. See [From a cPanel hosting account](/migrate/other-panel/#from-a-cpanel-hosting-account).

### From DirectAdmin shared hosting

Sign in to DirectAdmin with a login key on **From another panel**, tick the websites and databases you want, and KiwiPanel copies them straight here. It needs no root login and stores nothing in the account. See [From a DirectAdmin hosting account](/migrate/other-panel/#from-a-directadmin-hosting-account).

### Moving a whole KiwiPanel server

A move always runs on both servers:

1. **On the old server**, while it still runs: **Migrate › Move this server away** backs every website up fresh and checks the copies where the new server will read them.
2. **On the new server**: **Migrate › Move a server here** reads those copies with the old server's backup key file and brings the owners, plans and websites.
3. You point DNS to the new server, then end the move on the old server.

The new server reads the copies in one of two ways:

- **Through a place both servers can reach** (S3 storage, SFTP, Dropbox, pCloud, Koofr, or Box and Google Drive, which come with v0.9.52). This also works when the old server is switched off, sold or compromised: the new server then reads the backups the old server already sent there.
- **Directly**, with no storage account: the new server logs in to the old one over SSH, read-only. See [Direct move](/migrate/direct-move/).

By default the websites keep serving on the old server while they are copied and imported, and are paused only for a short **switch** at the end. See [The switch](/migrate/move-server-away/#keep-the-websites-online-and-switch-at-the-end).

## Now on this server

The **Migrate › Overview** page shows what runs at the moment: a move into this server (with how many websites are imported, failed or closed until the switch), and a move away from it (with the websites held in maintenance). Each line opens its page.

While a move or an import runs, a second move or import is refused, and so is a KiwiPanel update, until it ends.

## What a move never carries

No move or import brings:

- mail;
- cron jobs set up outside KiwiPanel (a KiwiPanel move brings a website's KiwiPanel cron jobs, turned off; cron jobs come with v0.9.52);
- databases made on the **MariaDB** pages outside any website;
- anything outside the website folders, such as a proxy website's program service (a systemd unit);
- staging links: a staging copy arrives as an ordinary website;
- what a website wrote on the old server after its backup was taken.

Each page lists what it carries before you start.

## Before you start

- **Install KiwiPanel on the new server**, at the same version as the old one or newer. A move from a newer KiwiPanel is refused until this server is updated.
- **Find the old server's backup key file** (`kiwipanel-backup-key-….txt`) for a move or an import from another KiwiPanel server. It opens the old server's encrypted copies. See [The backup decryption key](/backups/decryption-key/).
- **Install the PHP versions** the old websites use (see [Applications](/settings/applications/)). A server move skips a website whose PHP version is missing here; an import offers the newest version installed instead.

## Who can do this

- **Root administrator**: everything on the Migrate pages.
- **Administrators**: **Import a website**, and reading what the other pages show. Starting or ending a server move, and importing from another panel, are for the root administrator.
- **Root on the server**: the same moves with `kiwipanel migrate …` (see each page).
- Website owners do not see the Migrate menu.

## Related

- [Backups and restore](/features/backup-restore/)
- [Recovering Off-Server Copies](/features/restore-off-server/), to restore without any KiwiPanel server
