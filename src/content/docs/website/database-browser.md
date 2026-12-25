---
title: "Database browser"
description: "Open one of a website's databases in Adminer from its Database tab, signed in with a temporary account for that database only."
lastUpdated: 2026-12-23
---

The database browser is **Adminer**, opened from a website's **Database** tab for one database at a time. It runs on a DNS name of its own (for example `db.example.com`), and every Open signs you in with a temporary MariaDB account that reaches only that database. Nothing is installed by default: the root administrator installs it on **Settings › Applications**.

Since v0.9.54.

## Quick start

1. At your DNS provider, add an **A record** such as `db.example.com` pointing to the server's IP address.
2. As the root administrator, open **Settings › Applications**, find **Database browser**, type the name and press **Install**. KiwiPanel gets a Let's Encrypt certificate for it.
3. Open a website's **Database** tab and press **Open** in a database's row.
4. Read the dialog, then press **Open**. Adminer opens in a new tab, signed in to that database.

## Installing it

The card on **Settings › Applications** asks for one name, pre-filled with `db.` and the panel's address when the panel has one.

- **Choose a name under a domain you control.** (If a website here owns the domain you want, either use a domain with no website here, or first give the panel an address under that domain on **Settings › Server › Identity**.) KiwiPanel refuses a name that is a website's domain, a name under a website's domain (that domain's owner controls its DNS and could send the name, and the sign-ins, to another server), and a parent of the panel's address or of a website's domain (a page there could set cookies the panel or the website receives). A name under a website's domain is accepted when the panel's own address is under that domain too: with the panel at `panel.example.com` and `example.com` a website here, `db.example.com` and `db.panel.example.com` are fine. A separate domain of its own is the strongest choice.
- **The name must already point to this server.** Let's Encrypt checks it before anything is installed; if it fails, nothing is changed and the card names the record to fix.
- **With Cloudflare:** a name one level below your domain (`db.example.com`) may be proxied; two levels (`db.panel.example.com`) must be **DNS only**. DNS only is recommended either way: a proxy decrypts the database traffic.
- **The panel may stay on its IP address.** The browser accepts sign-ins from the address the card was installed from and from the panel's address. Using the panel at another IP or port: open the card from there and press **Accept sign-ins from this page's address**.
- **nftables is required.** It keeps the browser's PHP off the network. AlmaLinux, Rocky and Ubuntu have it, and KiwiPanel's installer adds it on Debian from v0.9.54; on a Debian server installed before, install it first (`apt install nftables`). The card says when it is missing.

Installing adds a system user (`kiwidb`), a firewall rule, a vhost and Adminer itself (a fixed version, checked against its SHA-256 before every use). **Switch off** stops it at once and keeps it installed; **Remove** takes everything away again. A name the browser used stays reserved: no website on this server can take it until the root administrator presses **Release** under **Reserved names**.

## Opening a database

**Open** in a database's row shows a dialog with:

- **Backups of this database:** its last backup on this server, and the newest copy at a place off the server with whether that copy was read back and checked. Administrators also get **Back up now**. These are facts, never a promise that the database is safe.
- **What to know before opening:** the browser can change and delete tables, rows and the whole database, and KiwiPanel does not stop or undo that. Its **Export** is not a backup (it leaves out triggers, events and routines). Files imported in it are limited to 32 MB; import a larger file with **Import** on the Database tab.

**Open** then signs you in, in a new tab. The line above the database list says which database is open for you, of which website, and until when; **Close it** ends it.

## How long it stays open

Each session lasts **60 minutes at most**, counted from when it was opened; need longer, press **Open** again (a new session of 60 minutes; the previous one is closed, so let a running query finish first). Long jobs such as a large import belong on the Database tab, which has no 60-minute limit. A session ends sooner, and the tab then says it has ended, when:

- you press **Close it**, or open another database (one database at a time per person);
- you sign out, your sessions are ended (Sign out everywhere, a password change), or your account is suspended;
- the website is suspended, put in Recently deleted, or changes owner;
- the database is restored, emptied (Empty website), replaced from production (a staging copy), or deleted: the session is closed **before** the change starts;
- the root administrator switches the browser off, removes it, stops website owners using it, or the panel's address changes;
- MariaDB's disk falls below the space KiwiPanel always keeps (see below).

If MariaDB does not answer when a session ends, its temporary account is dropped as soon as MariaDB is back; after 10 minutes this is an alert on **Settings › Notifications**.

A single statement that runs longer than **300 seconds** is ended. Each session can hold at most 2 MariaDB connections, so a second query run at the same time in another tab is refused ("max_user_connections"). The browser runs 4 PHP processes for everyone: while four long queries run, other people's pages wait.

## When MariaDB's disk is nearly full

A session can fill MariaDB's disk with ordinary inserts or one large query's temporary files, and a full disk stops MariaDB for every website. KiwiPanel looks at the free space of MariaDB's data folder and of its temporary folder (`/tmp` by default) every second:

- **the data folder:** below the space every large write keeps free (1 GB, or 5 % of the disk if that is more), **Open** is refused and every open session is closed; below half of it the browser is also **switched off** (switch it on again once space is freed);
- **the temporary folder:** below 20 % of its size (at most 1 GB; on Debian 13 `/tmp` lives in memory and is half the RAM), **Open** is refused and every open session is closed, but the browser is never switched off: temporary files go away when their query ends.

A fill faster than that can still beat it, and a website's own database login can fill the disk too: free space is still the administrator's to watch.

## What the temporary account can do

It is a MariaDB account made for the session and dropped at its end. It reaches only the one database, never `root`, another database, or MariaDB's own tables.

- **Can:** read and change rows; create, change and drop tables and indexes; lock tables (for imports); read existing views.
- **Cannot:** create views, triggers, events or stored routines (Adminer's **Events** box therefore says "Access denied"), read or write files on the server, or reach any other database.

## Who can do this

- **Open a database:** an administrator, or the website's owner, on their own websites only. A read-only demo account cannot.
- **Website owners** may use the browser unless the root administrator turns that off on the card (**Refuse website owners**). Turning it off closes every owner's open session at once.
- **Install, switch on and off, remove, release a name:** the root administrator. Other administrators see the card without its buttons.

## Troubleshooting

| What you see | What to do |
|---|---|
| **Open** is greyed out: "Open the panel at … to use the database browser" | Use the panel at one of the addresses named, or (root administrator) press **Accept sign-ins from this page's address** on the card. |
| "The administrator has not allowed website owners to use the database browser" | Ask the root administrator, or use the Database tab's own tools. |
| "… is being restored, emptied or deleted right now" | Wait for that to finish, then open it again. |
| The tab says "This database browser session has ended" | Open it again from the Database tab. |
| "This sign-in did not come from the KiwiPanel page that asked for it" | Open it from the panel's Database tab, not from a bookmark or another site. |
| Install fails at the certificate | The DNS record is missing or points elsewhere, or a proxy blocks Let's Encrypt. Fix the record and install again. Nothing was changed. |
| "nftables (the nft command) is not installed" | Install it (`apt install nftables` or `dnf install nftables`), then install again. |
| The card says "switched off: its firewall rule was missing" or "Adminer's file was not the pinned one" | KiwiPanel stopped it to be safe. Press **Switch on**: it loads the rule again or downloads Adminer again. |
| "MariaDB's disk has … free, below the … it always keeps" | Free space on the disk that holds MariaDB's data, then open it again. |
| The card says "switched off: MariaDB's disk fell below half the space it always keeps" | Free space, then press **Switch on**. |
| An alert "The database browser's record is damaged"; new websites and domain changes refused | The agent cannot read `/var/lib/kiwipanel/dbbrowser/state/state.json`. As root, compare it with `state.json.prev` beside it (the record before its last change) and copy that over it. The browser then stays switched off: check its reserved names on the card (a name reserved in the lost change is not in the copy), then press **Switch on**. |
| The card says the browser's PHP "lacks …; the sign-in cannot work" (and **Open** is refused) | A PHP extension the sign-in needs is missing for that PHP version: install it on its **Extensions** tab, or install the browser again. |
