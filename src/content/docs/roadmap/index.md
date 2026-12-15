---
title: "Roadmap"
description: "What KiwiPanel does today and what comes next, phase by phase. Kept equal to the roadmap in KiwiPanel's README."
lastUpdated: 2026-12-12
---

What KiwiPanel does today and what comes next. An item is ticked only when it is built and tried on real servers. Priorities may change with real-world use and feedback.

KiwiPanel is pre-alpha: until the first release that promises to keep users' data, an update that changes the database means reinstalling.

:::note[Saved but not applied yet]
On a website's **Settings** tab, suspend, redirects, directory listing, hotlink protection, static content (gzip), resource limits and index files are saved but not applied to the web server yet. Suspending a website only marks it as suspended: it stays online. Both are planned in Phase 5 below.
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
- [x] Website settings: HTTP auth, rewrite rules, PHP, SSL, danger zone (the security, static content, limits, index files and redirects tabs save their values but do not apply them yet: see Phase 5)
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

---

## Phase 4 — Backups off the server, apps and migration (mostly done)
**Goal:** Keep data safe off the server, run WordPress well, and make moving to KiwiPanel easy.

- [x] Off-server copies to up to three places (S3-compatible, SFTP, Dropbox, pCloud, Koofr, Box, Google Drive), age-encrypted, verified, with retention
- [x] Box as a place, its one-use token kept renewed on the server (tried on a real account: copies, readback, a restore, a renewal across an agent restart)
- [x] One-click WordPress install
- [x] Website cron jobs, run as the website's user (tried on Ubuntu, Debian and AlmaLinux)
- [x] Imports from other panels name the old server's cron jobs
- [x] WordPress Toolkit (updates with automatic restore, verification, one-time login, hardening, address change)
- [x] WordPress staging copies with refresh from production
- [x] Import one website from another KiwiPanel
- [x] Move a whole KiwiPanel server, through a backup place or directly over SSH (streamed)
- [x] Import from aaPanel, CloudPanel, CyberPanel, FastPanel, HestiaCP, Virtualmin, WPTangToc OLS and servers set up by hand (nginx or Apache)
- [ ] cPanel and DirectAdmin import, then Plesk
- [ ] Push a staging copy back to production
- [ ] An attached disk as a backup place

---

## Phase 5 — Hardening & Operations (planned)
**Goal:** Fewer surprises for whoever runs the server.

- [ ] Schema freeze before the first release that keeps users' data (from then on, upgrades by migration instead of reinstall)
- [ ] Suspending a website takes it offline (today the switch only marks it as suspended)
- [ ] Apply the website settings that are saved but not applied yet (directory listing, gzip, limits, index files, redirects, hotlink protection)
- [x] Alerts by email, Telegram and webhooks (Slack, Discord, ntfy), with a heartbeat to an outside monitor
- [ ] Two-factor authentication
- [ ] A weekly fresh-install and update drill on every supported distribution
- [ ] Test that backups really restore, not only that their bytes match
- [ ] Protect the off-server storage account from a hacked server
- [ ] Fail2ban for the panel and websites, not only SSH
- [ ] Warn about vulnerable WordPress plugins and themes
- [ ] A first-run checklist and one "Needs attention" page for the whole server
- [ ] Install and remove PHP versions and extensions from Settings → Applications
- [ ] Strictly typed agent protocol for every route
- [ ] SELinux policy (KiwiPanel sets SELinux to Permissive today) and AppArmor
- [ ] Config drift detection
- [ ] WAF for hosted sites, malware scanning

---

## Phase 6 — Ecosystem (planned)
**Goal:** Features that grow the ecosystem.

- [ ] DNS zones and email hosting
- [ ] More one-click apps (Laravel, Node.js)
- [ ] JSON API with an OpenAPI spec
- [ ] Prometheus-compatible metrics
- [ ] Performance tuning presets (OPcache, MariaDB)
- [ ] Per-site traffic accounting
- [ ] phpMyAdmin per database
- [ ] Per-account CPU and memory limits

---

## Phase 7 — KiwiPanel Cloud (planned)
**Goal:** Services around the panel, and the commercial license.

- [ ] cloud.kiwipanel.com
- [ ] Offline license file for the commercial license
- [ ] KiwiPanel Cloud backups: off-server storage a hacked server cannot delete

## Supported systems

KiwiPanel supports Linux distributions that are not end-of-life and have systemd 249 or newer:

| Distribution | Versions |
|---|---|
| Debian | 12, 13 |
| Ubuntu LTS | 22.04, 24.04, 26.04 |
| AlmaLinux, Rocky Linux | 9, 10 |
| RHEL | 9 and compatible derivatives |

Debian 11, AlmaLinux 8, Rocky Linux 8 and RHEL 8 are not supported: their systemd is older than 249. CentOS Stream and end-of-life distributions are not supported.
