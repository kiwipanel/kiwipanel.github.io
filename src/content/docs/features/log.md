---
title: "System Logs"
description: "Read the server's own logs in KiwiPanel: updates, installation, the panel, the agent, security events, OpenLiteSpeed, MariaDB, PHP and terminal sessions."
lastUpdated: 2026-12-12
---

**System › Logs** shows the server's own logs in the browser, so you can see what the panel, the web server, the database and PHP did without logging in over SSH. A website's own access, error and PHP logs are on its **Logs** tab: see [Website Logs](/website/log/).

## Quick start

1. Open **System › Logs**. The **Update Logs** tab opens first.
2. Pick a tab.
3. Choose how many lines to show (50 to 1,000; 100 by default), filter by level or type a word in **Search**.
4. Tick **Auto-refresh (5s)** to follow a log as it grows, or press **Refresh**.

## The tabs

| Tab | What it shows | Where it is read from |
|---|---|---|
| **Update Logs** | Each KiwiPanel update: what was prepared, installed and checked | `/var/log/kiwipanel/update.log` |
| **Installation Logs** | The installer's output | `/opt/kiwipanel/logs/install.log` |
| **Panel Logs** | The panel's own messages: start, requests, errors | the systemd journal of `kiwipanel` |
| **Agent Logs** | The root agent's messages: website changes, backups, the watchdog, terminals | the systemd journal of `kiwipanel-agent` |
| **Security Logs** | Panel sign-ins and failed sign-ins, logouts, rate limits and blocked addresses, the panel lock, terminal access | `/var/log/kiwipanel/security.log` |
| **OpenLiteSpeed Service** | The web server's own error log | `/usr/local/lsws/logs/error.log`, or the journal when no file is found |
| **MariaDB Service** | The database server's error log | `/var/log/mysql/error.log` (Debian, Ubuntu), `/var/log/mariadb/mariadb.log` (AlmaLinux, Rocky, RHEL), or the journal |
| **PHP / LSPHP** | PHP errors that are no single website's: PHP failing to start, OPcache running out of memory, a broken extension | see below |
| **Terminal Sessions** | Every website terminal and rescue terminal session, with the commands typed | `/var/log/kiwipanel/terminal/` |

When the OpenLiteSpeed, MariaDB or PHP tab finds no log, it lists the places it looked.

### PHP / LSPHP

This tab reads OpenLiteSpeed's shared PHP output (`/usr/local/lsws/logs/stderr.log`), the server-wide PHP error log (`/var/log/lsws/php_error.log`, used by PHP that runs outside a website, such as WP-CLI), and each PHP version's own `error.log`. With more than one PHP version installed, the **Version** list shows one version's log beside the shared ones.

An empty tab is usually good news: PHP writes here only when something fails before a website's own code runs.

### Terminal Sessions

Each session shows its type (**Global Terminal** for the rescue terminal, **Website Terminal**), the Linux user, the address it came from, when it started and how many commands were typed. Open a session to read its commands. Filter by type or by **Active** and **Closed**, or search the commands.

Commands that look as if they carry a password (`passwd`, `mysql -p`, `curl -u`, `openssl` and similar) are not recorded.

## Download

**Download Current Log** saves the lines the tab has loaded, not the whole file. To keep a whole log, copy the file over SSH.

## Clearing

Nothing on **System › Logs** clears a log. A website's own logs are cleared on its **Logs** tab ([Website Logs](/website/log/)).

## How logs are kept

- **OpenLiteSpeed's own logs** in `/usr/local/lsws/logs` are rolled by OpenLiteSpeed itself; KiwiPanel does not rotate them.
- **The server-wide PHP error log** `/var/log/lsws/php_error.log` is rotated by logrotate daily or at 50 MB, 30 kept, compressed, as OpenLiteSpeed's worker rather than root (`/etc/logrotate.d/kiwi_ols`). The agent rewrites that file at start only while it is still exactly as KiwiPanel wrote it, so your own edits are kept.
- **The security log** is rotated by the panel itself at 50 MB, with 10 older files kept for up to 90 days, compressed.
- **The update log** keeps its newest 1,000 entries; older ones are dropped when the panel starts.
- **Panel and agent logs** live in the systemd journal and follow the journal's own size limits.
- **Terminal session logs** are never removed by KiwiPanel. On a busy server, check the size of `/var/log/kiwipanel/terminal/` now and then.
- **A website's own logs** are kept as described on [Website Logs](/website/log/#how-long-logs-are-kept).

## Who can do this

Administrators. Website owners do not see **System › Logs**; they see their own website's [Logs tab](/website/log/).

## Troubleshooting

| What you see | What to do |
|---|---|
| "Logs not available (insufficient permissions …)" on Panel or Agent Logs | The panel cannot read the journal. Read it over SSH: `journalctl -u kiwipanel -n 200` or `journalctl -u kiwipanel-agent -n 200`. |
| "No OpenLiteSpeed logs found" or "No MariaDB/MySQL logs found" | The service is not installed, not running, or logs somewhere else. The message lists the places checked. |
| PHP sites answer with errors and the website's PHP log is empty | Look at **PHP / LSPHP** first: PHP may fail before any website code runs. Then the **OpenLiteSpeed Service** tab. |
| A PHP version shows as stopped on **System › Service Health** | Its errors are on the **PHP / LSPHP** tab. See [Self-Healing Services](/features/selfheal/). |
| `/var/log` is filling up | Look for large files in `/var/log/kiwipanel/terminal/` and `/var/log/lsws/`. Website logs are cleared from each website's Logs tab. |
