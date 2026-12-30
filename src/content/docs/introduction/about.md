---
title: "About KiwiPanel"
description: "What KiwiPanel is, what it includes, who it is for, its licence, and the state of the project."
lastUpdated: 2026-12-12
---

KiwiPanel is a lightweight control panel for a server that runs websites on OpenLiteSpeed, MariaDB and PHP (a "LOMP" stack), on Linux.

:::caution[Pre-alpha: do not use it for production yet]
KiwiPanel is still pre-alpha. The database schema can change between releases, and such a change means installing the server again. Use it on servers you can rebuild.
:::

## Quick start

1. [Install it](/introduction/install/) on a fresh server.
2. [Sign in for the first time](/introduction/web/).
3. [Create your first website](/website/create/).

## What it is

- **Written in Go.** The panel runs as an unprivileged user. Work that needs root (Linux users, the web server's configuration, the firewall) is done by a separate root agent, which the panel can only ask through a checked local API.
- **Standard Linux underneath.** Ordinary configuration files and systemd services, listed on [Locations](/introduction/locations/), so you can always see what the panel did.
- **One Linux user per website.** Each website's folder is closed to every other website and every other client on the server.

## What it includes

| Area | What you get |
|---|---|
| Websites | PHP, static and reverse-proxy websites; SSL with Let's Encrypt; rewrite rules; password-protected folders; a file manager and a sandboxed terminal per website; [Recently deleted](/website/recently-deleted/) to undo a delete. See [Creating a Website](/website/create/). |
| WordPress | One-click install, and the [WordPress Toolkit](/wordpress/toolkit/): updates with a backup first and an automatic restore, file checksum checks, a one-time login, hardening, fixing WordPress's address, and [staging copies](/wordpress/staging/) you can refresh from production. |
| Databases | MariaDB for each website, with backups, imports, and restores that can be undone. See [Database](/website/database/) and [MariaDB](/features/mariadb/). |
| Backups | Full or files-only website backups, differential backups, a restore page with Undo, and encrypted copies to up to 3 places at once: S3-compatible storage, SFTP, Google Drive, Dropbox, pCloud, Koofr or Box. See [Backups and Restore](/features/backup-restore/). |
| Migration | Import one website or a whole KiwiPanel server, or bring websites from cPanel, DirectAdmin, aaPanel, CloudPanel, CyberPanel, FastPanel, HestiaCP, LarVPS, Virtualmin, WPTangToc OLS, or nginx and Apache set up by hand. See [Migrate](/migrate/). |
| Users | Administrators and clients, plans with limits, and disk limits per client. See [Users](/users/users/) and [Plans](/users/plans/). |
| Server | Firewall, SSH settings and keys, Fail2ban, a health scan, service restarts after a crash, updates of KiwiPanel, OpenLiteSpeed, PHP and the system, and a [rescue token](/features/rescue-token/) for root-level changes. |

New in the latest releases (v0.9.54 to v0.9.56, December 2026):

- **Two-factor sign-in** with an authenticator app. See [Two-factor sign-in](/users/two-factor/).
- **PHP versions and extensions** installed and removed from the panel, **Node.js**, an **object cache** per website, Composer and WP-CLI. See [Applications](/settings/applications/).
- **A database browser** (Adminer) for each website's databases. See [Database browser](/website/database-browser/).
- **Safer updates**: a failed update puts back the previous release and its database, and an update waits for running backups and restores. See [Updating KiwiPanel](/features/update/).
- **More in the `kiwi` rescue tool**: `verify`, `fix`, `unban`, `space` and `report`. See [kiwi](/reference/kiwi/).

The [roadmap](/roadmap/) lists every release's changes and what comes next.

## Who it is for

- Developers who want to see how their server works.
- People with a VPS who prefer a small tool to a heavy one.
- Administrators who want plain configuration files they can read and reproduce.

## Licence

KiwiPanel is **source-available**, not open source. Its licence is a Business Source License (BSL-style):

- Free to use for individuals, non-profit organisations and businesses with less than USD 100,000 of yearly revenue.
- You may run and change it on servers you own or control. You may not redistribute it, offer it as a hosted service, or resell it.
- Other businesses need a commercial licence.

The full text is in `LICENSE.md` in the KiwiPanel repository.

## Supported systems

Debian 12 and 13; Ubuntu 22.04, 24.04 and 26.04; Rocky Linux, AlmaLinux and RHEL 9 and 10. systemd 249 or newer is required, so the version 8 of the Red Hat family is not supported. See [Installation](/introduction/install/).

## Related

- [Installation](/introduction/install/)
- [Roadmap](/roadmap/)
