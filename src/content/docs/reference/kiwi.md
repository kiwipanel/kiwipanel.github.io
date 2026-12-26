---
title: "The kiwi rescue tool"
description: "kiwi, the bash tool at /usr/local/bin/kiwi: diagnose the panel and restore KiwiPanel's own state when no KiwiPanel program runs, and which of its commands to avoid."
lastUpdated: 2026-12-26
---

`kiwi` is a bash script for the day the `kiwipanel` program or the panel is broken: it shows what is wrong, and it can put KiwiPanel's own state back from a copy on the server without any KiwiPanel program.

## Quick start

As root:

```bash
kiwi                       # the list of commands
kiwi logs 100              # the panel's last 100 log lines
kiwi backup list           # KiwiPanel's own copies on this server
kiwi restore newest        # put KiwiPanel's own state back from the newest copy
```

`kiwi` refuses to run without root.

## When to use it

Use the first of these that runs:

1. `kiwipanel panel restore <copy>`, normally. See the [`kiwipanel` command](/reference/cli/#kiwipanels-own-state).
2. `kiwipanel-agent state restore <copy>`, when the `kiwipanel` program is broken.
3. `kiwi restore <copy>`, when neither program runs.
4. The manual steps in `README-RESTORE.txt` inside every copy.

The whole ladder is in [When the `kiwipanel` command itself is broken](/features/backup-restore/#when-the-kiwipanel-command-itself-is-broken).

`kiwi` lives at `/usr/local/bin/kiwi`. The agent keeps it current: each time the agent starts, it writes its own copy over the file when the file differs. A change you make to the file is undone at the next agent start.

## KiwiPanel's own copies

These work on the copies in `/var/lib/kiwipanel/backups/panel`, the same copies the [Backups page](/features/backup-restore/#restore-kiwipanel) and `kiwipanel panel backup` make. They need `tar`, `zstd` (or `gzip` for older copies), `sha256sum`, `systemctl` and `curl`.

### List and check

| Command | What it does |
|---|---|
| `kiwi backup list` | The copies, newest first: name, when made (server time), why (Daily, Back up now, Before update), version, how many websites, users and databases, size. `kiwi backup` alone does the same. |
| `kiwi backup check <copy>` | Unpacks the copy into a scratch folder beside the copies, checks every file against its `SHA256SUMS`, and runs SQLite's integrity check on the database copy when `sqlite3` is installed. Changes nothing. |

`<copy>` is a name from the list, a unique start of one, `newest`, `newest-daily` or `before-update`. `kiwi` takes only copies from that folder; for a copy given by its path, use `kiwipanel panel restore <path>`.

A passing check means the copy is intact, not that it is authentic: what vouches for it is that only root writes in that folder.

### Restore

```bash
kiwi restore before-update
```

1. `kiwi` unpacks and checks the copy as `backup check` does. A copy that fails is refused and nothing is changed.
2. It shows the copy's time, version and counts, and up to 40 of the paths it will replace or create.
3. You type `restore` to go on. `--yes` (`-y`) skips the question.
4. It stops the panel, then the agent, keeps a copy of every file it replaces, puts the copy's files in place, starts the agent, then the panel, and waits up to a minute for the panel to answer.
5. On any error it puts every file back as it was and starts the services again.

By default it puts back the core set: the panel database, `/var/lib/kiwipanel/panel-state` (the data key and the CSRF key), the provisioning journals, and `/opt/kiwipanel/config`.

`--only <path>` restores one file or folder instead, and can be repeated. When only configuration files are chosen, no service is stopped; for an OpenLiteSpeed file, apply it afterwards with `/usr/local/lsws/bin/openlitespeed -t && systemctl reload lsws`.

```bash
kiwi restore newest-daily --only /opt/kiwipanel/config/kiwipanel.toml
```

:::caution[Restoring forgets what came after the copy]
Websites, databases and settings created after the copy are unknown to the panel afterwards. Their files and databases stay on the server.
:::

`kiwi restore` checks less than `kiwipanel panel restore`: the hashes and the paths, not the list of members, the database's schema version, or that the data key opens a stored password. Prefer `kiwipanel panel restore` whenever it runs.

### Undo

```bash
kiwi restore undo
```

Puts back what the last `kiwi restore` replaced, after you type `restore` (or with `--yes`). It undoes only restores made by `kiwi`; for one made by `kiwipanel panel restore`, run `kiwipanel panel restore undo`. The three newest undo sets are kept.

If a `kiwi restore` was cut off (a lost connection, a power cut), nothing rolls it back by itself, and the next `kiwi restore` refuses: run `kiwi restore undo` first. While a `kiwipanel panel restore` is unfinished, `kiwi restore` refuses too.

Every check, restore and undo is logged to `/var/log/kiwipanel/state-restore.log`.

## Diagnostics

| Command | What it does |
|---|---|
| `kiwi status` | One line, Healthy, Degraded or Unhealthy, then a full report: installation, OS and memory, the panel's service, the agent, OpenLiteSpeed, MariaDB and the agent's socket, the wrapper, the configuration, the program, folder owners, ports 8443, 443 and 80 and the firewall, the processes, disk space and the tools it needs. It goes on to the end when something fails. |
| `kiwi logs [N]` | The panel's last N journal lines (50). |
| `kiwi errors` | The panel's last 100 error lines from the journal. |
| `kiwi monitor` | A screen that refreshes every 2 seconds: service state, CPU and memory, connections to port 8443, disk use, the last log lines. Ctrl+C ends it. |
| `kiwi version` | The installed KiwiPanel version and the tool's own version. |
| `kiwi paths` | Where KiwiPanel's files are: programs, services, configuration, database, data key, logs, the agent's socket, the panel's certificate, update state and backups. |
| `kiwi users` | The panel's accounts: ID, user name, role, status and when each was made. It reads the database without changing it and works with the panel stopped. The same as `kiwipanel panel users`. |
| `kiwi wrapper` | Whether `/usr/local/bin/kiwipanel` exists, points at the program and is valid bash. |
| `kiwi network` | Whether the panel answers on its port and is ready, whether `8.8.8.8` answers a ping, whether names resolve, and the network interfaces. |
| `kiwi db` | The panel database's size and mode, whether a process has it open, and SQLite's integrity check when `sqlite3` is installed. The check reads the database without writing anything beside it. |
| `kiwi space` | Where the disk space went: each filesystem, then the website and database backups, KiwiPanel's own copies, uploads in progress, MariaDB's data, `/var/log`, the journal and the five largest website folders, with where to free space. A full disk is the usual reason the panel, MariaDB or OpenLiteSpeed stop. |
| `kiwi verify` | Compares the two binaries, and from kiwi 1.5.0 the installed `kiwi` itself, with the SHA-256 checksums published with the installed release on GitHub, and prints both. It finds a cut or damaged file, a test build installed by hand, or an update that did not finish. Someone who took root could change `kiwi` too, so to be sure, compare the printed hashes with the release page from another computer. |
| `kiwi report` | Writes `/root/kiwi-report-<time>.txt` (only root can read it) to send when you ask for help: versions, `kiwi status`, `kiwipanel check`, the update's state and the last 200 lines of the panel and the agent. IP addresses, email addresses, the host name, links (the panel's holds its passcode), support tokens and user names are masked, and request lines are left out. Website names stay: read it before you send it. |

The panel's certificate is `/opt/kiwipanel/ssl/panel/kiwipanel.crt`. Read its end date with `openssl x509 -enddate -noout -in /opt/kiwipanel/ssl/panel/kiwipanel.crt`. A website's certificate is on its **SSL** tab.

## Locked out of the panel

| Command | When |
|---|---|
| `kiwipanel passcode show` | You forgot the end of the panel's address, `https://<server>:8443/<passcode>`. |
| `kiwipanel password` | You forgot the root administrator's password. |
| `kiwipanel 2fa reset <user>` | You lost the phone with the two-factor codes. |
| `kiwi unban <ip>` | Too many wrong passwords got your address banned (fail2ban's `kiwipanel-signin` jail, and `sshd`'s). Without an address it lists who is banned. The panel also refuses an address for 15 minutes on its own; that ends by itself, or at once with `kiwi restart`. |
| `kiwipanel rescue-token rotate` | You need a new rescue token, which unlocks root-level changes in the panel. |

When the panel does not open, `kiwi status` names what it finds first: the agent not running, a full disk, the panel's port closed in the firewall, each with its command. It also says when the panel was locked with `kiwipanel maintain lock` (`kiwipanel maintain unlock`), when automatic time is off (two-factor codes fail once the clock drifts), and why OpenLiteSpeed or MariaDB is down. If the panel's address name no longer opens (an expired certificate, DNS), `https://<server ip>:8443/<passcode>` always works.

## Ready for a disaster?

`kiwi status` ends with what decides whether this server can be rebuilt elsewhere if it is lost: the age of KiwiPanel's newest own copy, whether off-server copies are on and when each place last copied, and whether those copies are encrypted to your backup decryption key. Keep that key's file away from the server.

From kiwi 1.5.0 it also says whether anyone outside is told when the server goes silent: no heartbeat set, the heartbeat's last call and whether it failed, or that the panel stopped calling it. A heartbeat is set in [Settings › Notifications](/settings/notifications/); it is the one warning that still reaches you when the server is off or cut off.

## A first look after a break-in

`kiwi inspect --save` (kiwi 1.5.0) lists the facts to look at when the server may have been hacked: logins, root's keys, accounts, persistence, changed programs, setuid files, listeners, connections, processes, the websites' files, and the panel's accounts and sign-ins, each with how completely it was read. It changes nothing and never says the server is clean. What to do first, which copy of `kiwi` to run on a suspect server, and how to read the report are on [When you think the server was hacked](/system/hacked/).

## Starting, stopping and repairing

| Command | What it does |
|---|---|
| `kiwi start` | Starts the panel's service and shows its state. |
| `kiwi stop` | Stops the panel's service. |
| `kiwi restart` | Restarts the agent, which restarts the panel with it, and shows the panel's state. |
| `kiwi fix-service` | Reloads systemd and enables the panel's service. |
| `kiwi reinstall` | Restarts the agent, which writes the CLI wrapper, `kiwi` itself and its scripts again from its own release, then checks that `kiwipanel` runs. |
| `kiwi fix` | For binaries you copied by hand (SFTP, scp) into `/opt/kiwipanel/bin`: checks each one is a Linux program that runs (a cut upload is refused), makes both and their folder `root:root 0755`, points `/usr/local/bin/kiwipanel-agent` at the agent again, puts `/run/kiwipanel` back to `root:kiwisecure`, then restarts the agent and the panel and prints both versions. When a binary fails the check, nothing is restarted. |

Servers on KiwiPanel 0.9.55 or older still have the earlier `kiwi` until they update: there `kiwi fix` gave `/run/kiwipanel` to the panel (and wrote `/etc/tmpfiles.d/kiwipanel.conf` doing so at every boot), `kiwi cleanup` (removed since) deleted every service's journal entries older than 7 days, `kiwi reinstall` wrote a wrapper that refuses the program, and `kiwi users` failed. Update before using them; the new `kiwi fix` removes that tmpfiles entry.

## Who can do this

Root on the server, in a shell over SSH or the provider's console.

## Troubleshooting

| You see | What to do |
|---|---|
| `You should use kiwi as root` | Become root with `su -` and run it again. |
| `kiwi: command not found` | Restart the agent (`systemctl restart kiwipanel-agent`): at each start it writes the tool back to `/usr/local/bin/kiwi`. |
| `kiwi status` says Unhealthy or Degraded | The panel is not running, or not answering on its port. Read the rest of the report, run `kiwi errors`, then `kiwi restart`. |
| `the copy is compressed with zstd, which is not installed` | Install `zstd` with `apt install zstd` or `dnf install zstd`, then run the restore again. |
| `an earlier kiwi restore was interrupted` | Run `kiwi restore undo`, then the restore again. |
| `a kiwipanel restore is unfinished` | Run `kiwipanel panel restore undo` or `kiwipanel-agent state recover`. |
| `kiwi restores copies from … only` | You gave a path. Use `kiwipanel panel restore <path>`. |
| `the panel did not become ready` | Everything was put back. Read `kiwi errors` and `/var/log/kiwipanel/state-restore.log`. |
| `invalid binary ownership: root:root` from `kiwipanel` | An earlier `kiwi reinstall` rewrote the wrapper. Run `systemctl restart kiwipanel-agent`: the agent writes its own wrapper back within a minute anyway. |
| You ran `kiwi fix` on 0.9.55 or older | Update, then run `kiwi fix` again: it puts `/run/kiwipanel` back to `root:kiwisecure` and removes the old tmpfiles entry. |
