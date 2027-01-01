---
title: "Roadmap"
description: "What KiwiPanel does today and what comes next, phase by phase. Kept equal to the roadmap in KiwiPanel's README."
lastUpdated: 2026-12-26
---

What KiwiPanel does today and what comes next. An item is ticked only when it is built and tried on real servers; the release it came with is named beside it, and "in the next release" means it is built and comes with the release after v0.9.56. Nothing below Phase 5 is decided until it is built. Priorities may change with real-world use and feedback.

KiwiPanel is pre-alpha: until the first release that promises to keep users' data, an update that changes the database means reinstalling.

The latest release is **v0.9.56** (25 December 2026).

:::note[The last three releases]
- **v0.9.56** (25 December 2026): an [update](/features/update/) refuses to start while a backup, restore, import, WordPress job or package job runs, and no such job starts during an update; files that older installs left behind and no release reads are removed; an HSTS switch on each website's [SSL](/website/ssl/) page; the [`kiwi`](/reference/kiwi/) rescue tool gains `verify`, `fix`, `unban`, `space` and `report`. Updates in place from v0.9.54 and v0.9.55.
- **v0.9.55** (25 December 2026): a safer [update](/features/update/). The new release's database changes are tried on a copy before anything stops; a failed update puts back the previous release and its database; the update page says which step failed; website templates and the scripts root runs travel inside the agent, so an update brings them too; the steps for an update cut off by a power loss are written down. Updates in place from v0.9.54.
- **v0.9.54** (24 December 2026): [two-factor sign-in](/users/two-factor/), installing and removing PHP versions and extensions, [Node.js](/website/nodejs/) and an [object cache](/website/object-cache/) for each website, Composer and WP-CLI in website terminals, and a [database browser](/website/database-browser/). **It changed the database:** a server on v0.9.53 cannot update to it (the updater refuses before it stops anything). Install v0.9.54 or later on a fresh server and use **Migrate › Move a server here**.
:::

:::note[Since v0.9.53]
- v0.9.53 changed the database: a server on v0.9.52 cannot update to it (install it fresh and use **Migrate › Move a server here**). From v0.9.53 on, the updater refuses such a release before it stops anything.
- Website and client users have no SSH login. A key placed by hand in a website user's `~/.ssh`, a git deploy key included, no longer works: use the website's [SFTP](/website/sftp/) tab instead.
:::

## Phase 0 — Foundation (Pre-Alpha) (complete)
**Goal:** Establish a clean, inspectable core with minimal abstraction.

- [x] Installer bootstrap for supported Linux distributions
- [x] Go-based modular backend architecture with clean separation of concerns
- [x] CLI framework (`kiwipanel`) with comprehensive system-level operations
- [x] SQLite-based local state with SQLC for type-safe operations
- [x] Thorough system inspection (CPU, memory, disk, OS...) with `kiwipanel check`
- [x] OpenLiteSpeed + MariaDB + PHP stack provisioning
- [x] Clear separation between panel logic and system tooling
- [x] Internal logging and structured error handling
- [x] Kernel hardening via `kiwipanel harden kernel` with {check, apply, rollback}
- [x] Agent system for privileged operations with proper isolation

---

## Phase 1 — Core Panel Features (Alpha) (complete)
**Goal:** Make KiwiPanel usable for real servers with limited scope.

- [x] Rescuing and diagnosing tool (`kiwi` command line using bash)
- [x] Web-based self-update functionality
- [x] Web UI authentication with session management and role-based access control
- [x] Live dashboard with real-time VPS performance metrics
- [x] Agent system for privileged operations with separate binary
- [x] Service management (start/stop/reload)
  - OpenLiteSpeed
  - MariaDB
  - PHP
- [x] User management with isolated accounts, permissions, levels, and roles
  - Auto-generated credentials for new client users (crypto/rand, 16+ char passwords)
  - Client home directory creation with per-user UID (10000+)
  - PAM limits enforcement per user
  - System user verification (DB↔OS sync with orphan detection)
- [x] Comprehensive log viewer (OLS, MariaDB, system, website access/error logs with statistics)
- [x] Full website management:
  - Three site types: PHP, Reverse Proxy, Static (immutable at creation time)
  - Virtual host creation with an auto-generated Linux user per website (`{owner prefix}_{domain}`)
  - Client home directory + UID/GID collision resilience (agent retry + panel DB sync)
  - Confirmation page with directory structure preview
  - Document root configuration
  - PHP version selection (8.3, 8.4, 8.5 installed by default)
  - Domains and aliases at creation
  - Site-type guards (defense-in-depth: incompatible features return 404)
  - Website permission verification with fix commands
- [x] Database management (create/delete users & databases)
- [x] File manager with Ace Editor, upload (tus protocol), download, compress/decompress, chmod, search, trash
- [x] Safe defaults for permissions and filesystem layout with per-website Linux users
- [x] Non-destructive config generation (no silent overwrites)
- [x] Per-website sandboxed terminal with systemd sandbox and Linux user isolation
- [x] PHP version per site with suEXEC + lsphp pools
- [x] SSL/TLS management:
  - Free Let's Encrypt certificates (automated issuance + renewal)
  - Custom certificate upload
  - Certificate removal and renewal
  - Force HTTPS toggle
  - OLS virtual host SSL configuration
- [x] Plans with enforced limits (websites, domains, databases, disk, cron jobs) and switches (rewrite rules, reverse proxy, app install, cron presets, custom cron commands)
- [x] Demo mode (read-only admin account for showcasing)

---

## Phase 2 — Security & Hardening (complete)
**Goal:** Secure-by-default without hiding the system.

- [x] Security audit via `kiwipanel check` and the health report
- [x] Firewall management (UFW / firewalld) with preview and auto-rollback
- [x] Website terminal sandbox (systemd transient service, UID isolation, command guard, PATH restriction, rcfile, PAM limits)
- [x] Website settings: HTTP auth, rewrite rules, PHP, SSL, danger zone
- [x] PHP security: `open_basedir`, `disable_functions` presets, global hardening, audit trail
- [x] Fail2ban integration
- [x] SSH hardening (port, password login, root's keys) with rollback timer
- [x] System settings and tools (hostname, timezone, swap, updates, processes, ports, disk, reboot, NTP, DNS, sysctl, Cron Jobs page, audit log)

---

## Phase 3 — Core Reliability & Operations (complete)
**Goal:** Make KiwiPanel trustworthy with automated recovery, consistent backups and resource limits.

- [x] Idempotent installer with resume support, verification and readiness check
- [x] Embedded, checksummed SQLite schema with fail-closed startup
- [x] Signed release manifests; panel and agent updated together with database backup and rollback
- [x] Update trust boundary: root-only staging, root-owned binaries, verified after apply
- [x] Self-healing services and a watchdog that also heals units systemd gave up on
- [x] Fair CPU sharing: one busy website no longer starves the others (in the next release)
- [x] CPU and memory used by each website, now and over 24 hours (in the next release)
- [x] CPU and memory limits for each website, set in the owner's plan (in the next release)
- [x] Bandwidth per website, and a monthly allowance per client set in the plan (in the next release)
- [x] Website isolation (`0710` website folders, repaired daily)
- [x] Website ↔ database relationship, created with the website, removed with it
- [x] MariaDB management, database backups, restore with safety copy and Undo, large imports
- [x] Website backups: full and files-only, differential, schedules, server policy
- [x] Free-space and inode checks before every large write
- [x] Restore center with Undo
- [x] Backups of KiwiPanel itself, restorable from the CLI and from bash
- [x] Disk limits per client, with optional kernel group quotas
- [x] OpenLiteSpeed updates with website checks and rollback
- [x] Panel on its own domain with Let's Encrypt
- [x] Rescue token for root-level changes
- [x] Recently deleted websites
- [x] Alerts by email, Telegram and webhooks (Slack, Discord, ntfy), with a heartbeat to an outside monitor

---

## Phase 4 — Backups off the server, apps and migration (mostly done)
**Goal:** Keep data safe off the server, run WordPress well, and make moving to KiwiPanel easy.

- [x] Off-server copies to up to three places (S3-compatible, SFTP, Dropbox, pCloud, Koofr, Box), age-encrypted, verified, with retention
- [x] Box as a place, its one-use token kept renewed on the server (tried on a real account: copies, readback, a restore, a renewal across an agent restart)
- [x] Google Drive as a place (v0.9.52, KiwiPanel's own Google app, verified by Google)
- [x] One-click WordPress install
- [x] Website cron jobs, run as the website's user (tried on Ubuntu, Debian and AlmaLinux)
- [x] Imports from other panels name the old server's cron jobs
- [x] WordPress Toolkit (updates with automatic restore, verification, one-time login, hardening, address change)
- [x] WordPress staging copies with refresh from production
- [x] Import one website from another KiwiPanel
- [x] Move a whole KiwiPanel server, through a backup place or directly over SSH (streamed)
- [x] Import from cPanel (copied straight from the account, even a full one, or from its full backup), DirectAdmin (the websites you choose, copied straight from the account), aaPanel, CloudPanel, CyberPanel, FastPanel, HestiaCP, LarVPS, Virtualmin, WPTangToc OLS and servers set up by hand (nginx or Apache)
- [ ] Plesk import
- [ ] Push a staging copy back to production
- [ ] An attached disk as a backup place

---

## Phase 5 — Before the schema freeze (next)
**Goal:** settle what the frozen database and the on-disk layout must hold, then freeze at the first release that keeps users' data.

- [x] The updater refuses a release whose database would not start on this server, before it stops anything (in v0.9.53)
- [x] Suspending a website takes it offline: every address answers 403, its cron jobs stop, only an administrator suspends or resumes, a move keeps it suspended (in v0.9.53)
- [x] The website settings that were saved but never applied now really apply: compression, browser caching, index files, directory listing, redirects, hotlink protection, blocked IP addresses and PHP processes, each proven by a request; a backup or move carries them (in v0.9.53)
- [x] PHP websites no longer stall above 10 PHP requests at once on a server with more than one CPU (in v0.9.53)
- [x] Every PHP and static website refuses dot-files (`.git`, `.env`, `.htaccess`) (in v0.9.53)
- [x] Two-factor authentication designed on paper, and built (in v0.9.54; see Phase 6)
- [x] SFTP folder layout decided and built: an SFTP login is chrooted at its client's folder, made root's (in v0.9.53)
- [x] The web server's configuration is root's: the panel's own account can no longer rewrite what root loads (in v0.9.54)
- [x] The Let's Encrypt challenge folder moved out of the websites' own files, so an owner deleting it no longer breaks the web server's configuration check (in v0.9.54)
- [x] Access and error logs written again on OpenLiteSpeed 1.9.6, whose workers run as a new account (in v0.9.54)
- [x] A release's database changes are tried on a copy before the update stops anything (in v0.9.55)
- [x] A failed update puts back the previous release and its database; a panel refuses to start on a database a newer release changed (in v0.9.55)
- [x] The migration code a frozen schema needs, tried with a test migration: fresh install and upgrade end with the same database (in v0.9.55)
- [x] Website templates, the scripts root runs and unit settings travel inside the agent and reach updated servers (in v0.9.55); files older installs left behind are removed (in v0.9.56)
- [x] An update waits for running jobs, and no job starts during an update (in v0.9.56)
- [x] By-hand steps for an update cut off in the middle (in v0.9.55; see [If an update was interrupted](/features/update/#if-an-update-was-interrupted))
- [ ] Schema freeze (from then on, upgrades by migration instead of reinstall)

---

## Phase 6 — Security, WordPress and operations (planned)
**Goal:** the panel's own security, people hosting WordPress, and fewer surprises for whoever runs the server.

The panel's security
- [x] Two-factor authentication: an authenticator app and 10 recovery codes, a lock on wrong codes, an alert when a right password is stopped by its code; an administrator or root (`kiwipanel 2fa reset`) can turn it off for a lost phone; passkeys later (in v0.9.54, which changed the database)
- [x] Your sessions: where you are signed in, sign out one or all; a history of panel sign-ins, and an alert when an administrator signs in from a browser the account has never used (in v0.9.53)
- [x] Password guessing on the panel: an alert when an account or the whole panel gets many failed sign-ins, and a Fail2ban ban, on the panel's port only, for an address that keeps guessing (in v0.9.53)
- [ ] Fail2ban for websites (WordPress logins, xmlrpc), with the real visitor address behind Cloudflare

WordPress and websites
- [ ] Warn about vulnerable WordPress plugins and themes
- [ ] WordPress hardening rules on by default for new installs
- [ ] LiteSpeed Cache managed from the panel (install, purge, status)
- [x] SFTP for each website: its own user, chrooted, keys first, never a shell (in v0.9.53)
- [x] A database browser (Adminer) on its own address, signed in with a short-lived account for one database (in v0.9.54)
- [ ] Outgoing mail that works: a local relay to your SMTP provider, with a cap per website

Certificates
- [ ] Let's Encrypt by DNS (manual TXT record) for wildcards and servers behind a proxy
- [ ] Cloudflare Origin CA certificates accepted as custom certificates
- [ ] Check the domain points here before asking Let's Encrypt

Running the server
- [ ] A first-run checklist and one "Needs attention" page for the whole server, including PHP versions past their security support
- [ ] Test that backups really restore, not only that their bytes match
- [ ] A weekly fresh-install and update drill on every supported distribution
- [ ] Website uptime checks (a site that stops answering raises an alert)
- [ ] Measure and publish KiwiPanel's own memory and disk footprint on a 1 GB server
- [x] Size the server from its memory: MariaDB's buffer pool set at install, shown and offered later (raise, undo), a resize noticed; PHP's real memory use shown beside an estimate (in the next release)
- [ ] BBR congestion control and Transparent Huge Pages off
- [ ] Protect the off-server storage account from a hacked server
- [x] Install and remove PHP versions and extensions from Settings → Applications, each change checked with the package manager first and proven on the websites, an extension the websites cannot use removed again (in v0.9.54)
- [x] Composer and WP-CLI in website terminals and cron jobs, with the website's own PHP version (in v0.9.54)
- [x] A Valkey or Redis object cache for each website, run as the website's own user behind a socket only it can open (in v0.9.54)
- [x] Node.js versions side by side, official builds checked against the Node.js release keys, one chosen per website for its terminal, cron jobs and own programs, updated daily (in v0.9.54)
- [ ] A public demo server and a Proxmox community script

---

## Phase 7 — For developers (planned)
**Goal:** run more than PHP, and finish what is half there.

- [ ] Config drift detection for the website settings
- [ ] Limit who can reach the panel's sign-in page (addresses, enforced in the firewall)
- [ ] Block addresses or countries per website
- [x] [Node.js, Python and Go apps](/website/app/) that KiwiPanel starts and keeps running: one per proxy website, as the website's user, reachable only by that website, with variables and secrets, install and build commands (in the next release)
- [ ] Git deploy with a webhook and a deploy script
- [ ] Remote access to a database (through an administrator's SSH tunnel first; website SFTP logins never tunnel)
- [ ] Cloudflare DNS: records, DNS-01 certificates and Tunnel
- [ ] Traffic per website
- [ ] Malware scan (plugin and theme files checked against wordpress.org first)
- [ ] Every panel action available from the CLI, showing its steps before `--apply`
- [ ] A report after importing from another panel
- [ ] MariaDB tuning page and slow-query view
- [ ] Search across the panel
- [ ] Import from Mini Panel

---

## Phase 8 — Ecosystem (later)
**Goal:** features that grow the ecosystem.

- [ ] WAF for hosted sites (ModSecurity with the OWASP rules)
- [ ] JSON API with an OpenAPI spec and scoped tokens
- [ ] Prometheus-compatible metrics
- [ ] A disk limit per website (per client exists)
- [ ] More one-click apps (Laravel and others)
- [ ] Strictly typed agent protocol for every route
- [ ] SELinux policy (KiwiPanel sets SELinux to Permissive today) and AppArmor
- [ ] Docker, with its own security design (after the rest)
- [ ] Translations (Vietnamese first) — *decide at 1.0*

---

## Phase 9 — KiwiPanel Cloud (planned)
**Goal:** Services around the panel, and the commercial license.

- [ ] cloud.kiwipanel.com
- [ ] Offline license file for the commercial license
- [ ] KiwiPanel Cloud backups: off-server storage a hacked server cannot delete

---

## Kept for the future
- [ ] Resellers (WHM, DirectAdmin style): a reseller creates clients and plans within their own allowance, never touching the server

## Left out for now (not decided)
- DNS server and email hosting: deliverability and blocklists are a permanent job; outgoing mail and Cloudflare DNS cover the need
- Plain FTP: SFTP instead
- A choice of web servers or an app store: KiwiPanel is OpenLiteSpeed, MariaDB, PHP
- PHP versions without security support: the panel names them instead
- Website templates, for now
- Several servers in one panel — out of scope
- A one-time setup link instead of the installer's terminal output: the terminal is safer


## Supported systems

KiwiPanel supports Linux distributions that are not end-of-life and have systemd 249 or newer:

| Distribution | Versions |
|---|---|
| Debian | 12, 13 |
| Ubuntu LTS | 22.04, 24.04, 26.04 |
| AlmaLinux, Rocky Linux | 9, 10 |
| RHEL | 9 and compatible derivatives |

Debian 11, AlmaLinux 8, Rocky Linux 8 and RHEL 8 are not supported: their systemd is older than 249. CentOS Stream and end-of-life distributions are not supported.
