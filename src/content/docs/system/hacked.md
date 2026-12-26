---
title: "When you think the server was hacked"
description: "What to do first, how to run kiwi inspect (and which copy of it), how to read its report, and what to do with what it lists."
lastUpdated: 2026-12-26
---

A website was defaced, mail you did not send went out, your host sent an abuse notice, or a process looks wrong. This page is the order to work in. The tool for the first look is `kiwi inspect`, part of the [kiwi rescue tool](/reference/kiwi/) from kiwi 1.5.0 (the first KiwiPanel release after 0.9.56).

## Before anything else

1. **If abuse is happening now** (the server sends spam or attacks others, or your mail provider warned you): block it at your provider's firewall and keep your own way in (the provider's console). Do not reboot or power off yet: running processes and open connections are lost, and they are evidence.
2. **Keep the evidence:** take a snapshot of the disk at your provider, then run `kiwi inspect --save` (below) and copy the file it writes off the server.

Run `kiwi inspect --save` before you look around by hand or change anything: a second run is a different report.

## Run it

As root, over SSH or from the provider's console (the console matters when SSH is what was abused):

```bash
kiwi inspect --save
```

It takes one to four minutes and shows a progress line meanwhile. The report starts with a summary, then each check's lines.

| Option | What it does |
|---|---|
| `--save` | Also writes the whole report to `/root/kiwi-inspect-<time>-<random>.txt` (mode 0600) and prints its path and SHA-256. The terminal shows the first 50 items, critical ones first; the file keeps everything. |
| `--days N` | How far back the logs are read, 1 to 90 days. Default 30. |
| `--budget M` | The whole run's time limit, 1 to 30 minutes. Default 4. A check the time ran out for says so. |

`kiwi inspect` refuses to run without root: without root half its sources cannot be read, and a partial report would look like a short clean one.

When you run a copy of `kiwi` by its path, always run it as `/bin/bash -p <copy> inspect`, never `bash <copy> inspect`. Plain `bash` skips the script's first line and lets your login shell's settings run first; `kiwi inspect` refuses to start that way.

## Which copy of `kiwi` to run

The installed `kiwi` (`/usr/local/bin/kiwi`) is root's, and the agent writes it back every minute, so the panel cannot change it. Someone with root on the server can change anything, `kiwi` included. Pick by your situation.

### A server you suspect

Get `kiwi` from the release on your own computer, check it there, and copy it over:

```bash
# On your computer. Use the version the server runs (its /opt/kiwipanel/meta/version), for example v0.9.57:
curl -fsSLO https://github.com/kiwipanel/install/releases/download/v0.9.57/kiwi
curl -fsSLO https://github.com/kiwipanel/install/releases/download/v0.9.57/kiwi.sha256
sha256sum -c kiwi.sha256        # on a Mac: shasum -a 256 -c kiwi.sha256
scp kiwi root@your-server:/root/kiwi.fresh
```

Then on the server:

```bash
/bin/bash -p /root/kiwi.fresh inspect --save
```

Nothing of the server's fetches or checks this copy. The report's header names the copy that ran and its SHA-256, and its "Binaries against the release" check says whether the installed `kiwi` is the release's.

### `kiwi` is missing or broken, and you suspect no attack

For example the agent is stopped, so nothing writes `kiwi` back. On the server:

```bash
cd /root
curl -fsSLO https://github.com/kiwipanel/install/releases/download/v0.9.57/kiwi
curl -fsSLO https://github.com/kiwipanel/install/releases/download/v0.9.57/kiwi.sha256
sha256sum -c kiwi.sha256
/bin/bash -p /root/kiwi inspect
```

This proves the download arrived whole, nothing more: the check runs on the server's own `sha256sum`, which someone with root controls.

### What neither copy fixes

`kiwi` reads the server through the server's own programs (`ps`, `ss`, `journalctl`, `sshd`, the package database) and kernel. Someone with root who prepared for it can hide from any tool run on the server. If the report shows root-level signs, rebuild the server (below); do not try to prove it clean.

## Reading the report

`kiwi inspect` lists facts and how complete each check was. It never says "clean", "safe" or "not hacked", and nothing is coloured. **Use it to decide the next step, not to decide the server is fine.**

### The summary

One line per check: how many items it listed, how many of them are critical, and its status. A check with nothing listed still shows what it read, so an empty line never stands for "nothing there" without saying how much was looked at.

| Status | Meaning |
|---|---|
| `COMPLETE` | Everything the check covers was read. |
| `PARTIAL` | Part of it was read; the reason is beside it (a log that starts late, a list cut by time, a source that could not be opened). |
| `UNAVAILABLE` | The source could not be read at all (for example no route to GitHub for the release's checksums). |
| `TIMEOUT` | The check's own time limit ran out. |
| `NOT RUN` | The run's time budget ended before the check. |
| `NOT CHECKED` | This version does not look there. |

`CRITICAL` marks an item that is itself a sign of root-level access when you did not cause it: an unknown account with uid 0, a key or certificate authority you did not add, a changed system program, a login by a key no longer on file, a program running a file other than the one its path names, a log line that names someone other than the process that wrote it. A critical item you can explain (you added that key) is not a sign; one you cannot explain is.

The exit code is never a verdict: 0 when every check is complete, 2 when some check is not, 1 when it could not run.

### What it looks at

| Check | What it lists |
|---|---|
| Binaries against the release | KiwiPanel's binaries and the installed `kiwi` compared with the release's published checksums. |
| Who is told when this server goes silent? | Whether a heartbeat is set and when it last called; see [Settings › Notifications](/settings/notifications/). |
| Accounts | uid 0 accounts, accounts with a shell, account changes in the logs; KiwiPanel's own client and website accounts counted apart. |
| SSH access for root, and for other accounts | sshd's effective settings, every keys file sshd reads, keys with options (`command=`), certificate authorities, `AuthorizedKeysCommand`. |
| SSH host keys | Each host key's fingerprint, to compare from another computer (`ssh-keyscan` or your provider's console). |
| SSH logins accepted, failed logins | From the journal: every accepted login with its key, the busiest failing addresses (and whether one later logged in). |
| sudo and su | Who became root, and lines whose writer does not match the account they name. |
| A login by a key no longer on file | A key that logged in and has since been removed. |
| Changed system programs | The package manager's own verification of system programs. |
| Persistence, whatever its age | Units, timers, cron, sudoers, PAM, profiles, preload files, generators, drop-ins: anything not as its package or KiwiPanel shipped it, whatever its date says. |
| Setuid, setgid, capabilities | Every such file on the local filesystems, `/tmp`, `/dev/shm` and `/run`. |
| Listeners, outgoing connections | What listens now and on which address, and connections out now, connections to port 25 (sending mail directly) named. Nothing on a server records past connections. |
| Processes | Processes running deleted or unexpected programs, scripts run from `/tmp`, interactive shells on a network socket. |
| Website files | Each website's document root, as its vhost names it. Listed first, across all websites: files the web server would run inside an uploads folder (`wp-content/uploads` and the like), other PHP-named files and files with the execute bit there, links leading out of the website, and `.htaccess` or `.user.ini` lines that change how files run (`auto_prepend_file`, `SetHandler`, `AddHandler`, a rewrite to another host). Then each website's PHP files changed in the window: a few listed by name, many (an update or an install) as one line with the count and dates, the full list in the saved file. Stock WordPress and LiteSpeed Cache blocks, deny-all files and "Silence is golden" stubs are counted, not listed. A file in uploads is a reason to look, not proof: a few plugins keep PHP there. |
| Panel accounts | KiwiPanel's administrators made within the window, and how many accounts of each kind exist. An account deleted since is not there; its sign-ins still are. |
| Panel sign-ins | Every sign-in to the panel in the window by account and address, with the failed attempts from that address; a right password stopped by a wrong two-factor code (the password is known); the busiest failing addresses; totals; and how far back the panel's record reaches. |

In this version MariaDB's accounts show as `NOT CHECKED`. It never reads WordPress's administrators: check them in WordPress itself.

There is no mail check because KiwiPanel runs no mail server and keeps no mail log: the panel's alerts and the websites send through your own SMTP provider. Mail sent through it with a stolen password shows only in that provider's sending log, so look there. Mail sent straight from the server shows as connections to port 25 in "Outgoing connections".

The panel checks read KiwiPanel's database without changing it, through `kiwipanel panel users` and `kiwipanel panel signins`. On a release without these commands they show as `UNAVAILABLE`, with the reason.

What no run can tell you: whether logs were changed, whether a rootkit hides files or processes, whether the kernel or the tools were changed, which connections happened before the run.

### The saved file

The file holds addresses, user names, key comments and paths, unmasked, for your own records. Do not send it or a screenshot of it to anyone. To share details with support, use [`kiwi report`](/reference/kiwi/#diagnostics), which masks them.

## What to do with what it lists

The report ends with these steps every time:

1. **Root-level signs** (an unknown uid 0 account, a key or certificate authority you did not add, unknown or changed persistence, a changed program, a login by a key no longer on file): rebuild the server. Do not clean it in place.
2. **Signs only inside a website** (server-run files in uploads, a dangerous `.htaccess`): rebuild that website from clean sources and change its secrets, only if you have reason to believe it stayed inside that website. The report cannot show that an attacker went no further. When unsure, take the first step.
3. **Change every secret the server held, from another computer, before the new server uses any of them**, starting with your backup storage (its login, then check the copies are intact): DNS and registrar, the hosting provider's account, mail passwords, Git and deploy keys, private SSH keys stored on the server, the websites' `.env` and configuration secrets, TLS private keys, KiwiPanel's own (administrators' passwords, the rescue token, the passcode), and the heartbeat's address and the alert channels' tokens.
4. **Rebuild from a copy older than the break-in.** A copy taken after it carries the backdoor: a web shell travels with the files, a rogue WordPress administrator with the database. When you do not know the break-in's date, use the oldest copy you have, or rebuild from clean sources. See [Restoring without the old server](/features/restore-off-server/), and [Moving to a new server](/migrate/) (tick "the old server may have been compromised": it leaves the certificates and database passwords behind, not the website files, so reinstall WordPress core, plugins and themes from their sources).
5. Keep the old server blocked at the provider's firewall until the new one serves. If no heartbeat was set, set one on the new server first.
