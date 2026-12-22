---
title: "Database browser"
description: "Open one of a website's databases in Adminer from its Database tab, signed in with a temporary account for that database only."
lastUpdated: 2026-12-22
---

The database browser is **Adminer**, opened from a website's **Database** tab for one database at a time. It runs on a DNS name of its own (for example `db.example.com`), and every Open signs you in with a temporary MariaDB account that reaches only that database. Nothing is installed by default: the root administrator installs it on **Settings › Applications**.

Comes with the release after v0.9.53.

## Quick start

1. At your DNS provider, add an **A record** such as `db.example.com` pointing to the server's IP address.
2. As the root administrator, open **Settings › Applications**, find **Database browser**, type the name and press **Install**. KiwiPanel gets a Let's Encrypt certificate for it.
3. Open a website's **Database** tab and press **Open** in a database's row.
4. Read the dialog, then press **Open**. Adminer opens in a new tab, signed in to that database.

## Installing it

The card on **Settings › Applications** asks for one name, pre-filled with `db.` and the panel's address when the panel has one.

- **Choose a name under a domain you control**, not under a website's domain: that domain's owner controls its DNS. KiwiPanel refuses a name that is a website's domain or under one. A separate domain of its own is the strongest choice.
- **The name must already point to this server.** Let's Encrypt checks it before anything is installed; if it fails, nothing is changed and the card names the record to fix.
- **With Cloudflare:** a name one level below your domain (`db.example.com`) may be proxied; two levels (`db.panel.example.com`) must be **DNS only**. DNS only is recommended either way: a proxy decrypts the database traffic.
- **The panel may stay on its IP address.** The browser accepts sign-ins from the address the card was installed from and from the panel's address. Using the panel at another IP or port: open the card from there and press **Accept sign-ins from this page's address**.
- **nftables is required.** It keeps the browser's PHP off the network. AlmaLinux, Rocky and Ubuntu have it; on a Debian cloud image install it first (`apt install nftables`). The card says when it is missing.

Installing adds a system user (`kiwidb`), a firewall rule, a vhost and Adminer itself (a fixed version, checked against its SHA-256 before every use). **Switch off** stops it at once and keeps it installed; **Remove** takes everything away again. A name the browser used stays reserved: no website on this server can take it until the root administrator presses **Release** under **Reserved names**.

## Opening a database

**Open** in a database's row shows a dialog with:

- **Backups of this database:** its last backup on this server, and the newest copy at a place off the server with whether that copy was read back and checked. Administrators also get **Back up now**. These are facts, never a promise that the database is safe.
- **What to know before opening:** the browser can change and delete tables, rows and the whole database, and KiwiPanel does not stop or undo that. Its **Export** is not a backup (it leaves out triggers, events and routines). Files imported in it are limited to 32 MB; import a larger file with **Import** on the Database tab.

**Open** then signs you in, in a new tab. The line above the database list says which database is open for you, of which website, and until when; **Close it** ends it.

## How long it stays open

Each session lasts **60 minutes at most**, counted from when it was opened. It ends sooner, and the tab then says the session has ended, when:

- you press **Close it**, or open another database (one database at a time per person);
- you sign out, your sessions are ended (Sign out everywhere, a password change), or your account is suspended;
- the website is suspended, put in Recently deleted, or changes owner;
- the database is restored, emptied (Empty website), replaced from production (a staging copy), or deleted: the session is closed **before** the change starts;
- the root administrator switches the browser off, removes it, stops website owners using it, or the panel's address changes.

If MariaDB does not answer when a session ends, its temporary account is dropped as soon as MariaDB is back; after 10 minutes this is an alert on **Settings › Notifications**.

A single statement that runs longer than **300 seconds** is ended. Each session can hold at most 2 MariaDB connections, so a second query run at the same time in another tab is refused ("max_user_connections"). The browser runs 4 PHP processes for everyone: while four long queries run, other people's pages wait.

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
