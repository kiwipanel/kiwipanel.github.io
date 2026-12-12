---
title: "The kiwi rescue tool"
description: "kiwi, the bash tool at /usr/local/bin/kiwi: diagnose the panel and restore KiwiPanel's own state when no KiwiPanel program runs, and which of its commands to avoid."
lastUpdated: 2026-12-12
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
| `kiwi status` | One line, Healthy, Degraded or Unhealthy, then a full report: installation, OS and memory, the panel's service, the wrapper, the configuration, the program, folder owners, ports 8443, 443 and 80 and the firewall, the process, disk space and the tools it needs. |
| `kiwi logs [N]` | The panel's last N journal lines (50). |
| `kiwi errors` | The panel's last 100 error lines from the journal. |
| `kiwi monitor` | A screen that refreshes every 2 seconds: service state, CPU and memory, connections to port 8443, disk use, the last log lines. Ctrl+C ends it. |
| `kiwi version` | The installed KiwiPanel version and the tool's own version. |
| `kiwi paths` | Where KiwiPanel's files are. |
| `kiwi wrapper` | Whether `/usr/local/bin/kiwipanel` exists, points at the program and is valid bash. |
| `kiwi network` | Whether the panel answers on `localhost:8443`, whether `8.8.8.8` answers a ping, whether `google.com` resolves, and the network interfaces. |
| `kiwi db` | The panel database's size and mode, whether a process has it open, and SQLite's integrity check when `sqlite3` is installed. |
| `kiwi ssl` | Looks for `/opt/kiwipanel/ssl/cert.pem`, which no installation has, so it says the certificate was not found. |

What to know about their output today:

- When the panel is not running, `kiwi status` prints a short verdict (Unhealthy or Degraded) and stops there. Use `kiwi logs` and `kiwi errors`.
- `kiwi status` stops early, too, when one of `systemctl`, `journalctl`, `ss`, `lsof`, `curl` or `openssl` is missing.
- Its folder check warns that `/opt/kiwipanel`, `/etc/kiwipanel` and `/var/lib/kiwipanel` are not owned by `kiwipanel:kiwisecure`. They belong to root on purpose: ignore it. See [Locations](/introduction/locations/).
- `kiwi paths` names the database as `/var/lib/kiwipanel/kiwipanel.db`. It is `/opt/kiwipanel/data/kiwipanel.db`.
- The panel's certificate is `/opt/kiwipanel/ssl/panel/kiwipanel.crt`. Read its end date with `openssl x509 -enddate -noout -in /opt/kiwipanel/ssl/panel/kiwipanel.crt`.

## Starting and stopping

| Command | What it does |
|---|---|
| `kiwi start` | Starts the panel's service and shows its state. |
| `kiwi stop` | Stops the panel's service. |
| `kiwi restart` | Restarts the panel, then reloads systemd and restarts the agent. |
| `kiwi fix-service` | Reloads systemd and enables the panel's service. It does not reinstall the unit, although its help says so. |

## Commands to avoid

These are in `kiwi help` but do harm or do not work today.

| Command | What it does today |
|---|---|
| `kiwi fix` | **Do not run it.** It gives the panel's account (`kiwipanel:kiwisecure`) ownership of everything under `/opt/kiwipanel`, `/etc/kiwipanel`, `/var/lib/kiwipanel` and `/var/log/kiwipanel`, including the programs root runs and the MariaDB root password in `/etc/kiwipanel/secrets.env`. That undoes the separation that keeps a compromised panel from becoming root. It also sets those folders to `750`, which shuts website terminals out of `/var/lib/kiwipanel`. It then runs `kiwi cleanup` and restarts the panel and the agent. `kiwi status` suggests it; ignore that. |
| `kiwi cleanup` | Deletes `.log` files older than 30 days under `/var/log/kiwipanel`, and runs `journalctl --vacuum-time=7d`, which deletes the journal entries older than 7 days of **every** service on the server, including the SSH logins that **Security › Audit Log** reads. |
| `kiwi reinstall` | Asks first, then rewrites `/usr/local/bin/kiwipanel` with a check that refuses the program's normal owner, `root:root`. Afterwards every `kiwipanel` command fails with `invalid binary ownership: root:root`. |
| `kiwi users` | Calls `kiwipanel users list`, which does not exist, and fails. List users on **Users › Users List**. |

## Who can do this

Root on the server, in a shell over SSH or the provider's console.

## Troubleshooting

| You see | What to do |
|---|---|
| `You should use kiwi as root` | Become root with `su -` and run it again. |
| `kiwi: command not found` | Restart the agent (`systemctl restart kiwipanel-agent`): at each start it writes the tool back to `/usr/local/bin/kiwi`. |
| `kiwi status` prints Unhealthy or Degraded and stops | The panel is not running, or not answering on port 8443. Run `kiwi errors`, then `kiwi restart`. |
| `the copy is compressed with zstd, which is not installed` | Install `zstd` with `apt install zstd` or `dnf install zstd`, then run the restore again. |
| `an earlier kiwi restore was interrupted` | Run `kiwi restore undo`, then the restore again. |
| `a kiwipanel restore is unfinished` | Run `kiwipanel panel restore undo` or `kiwipanel-agent state recover`. |
| `kiwi restores copies from … only` | You gave a path. Use `kiwipanel panel restore <path>`. |
| `the panel did not become ready` | Everything was put back. Read `kiwi errors` and `/var/log/kiwipanel/state-restore.log`. |
| `invalid binary ownership: root:root` from `kiwipanel` | `kiwi reinstall` rewrote the wrapper. Run `/opt/kiwipanel/bin/kiwipanel <command>` directly until the wrapper is replaced. |
| You ran `kiwi fix` | The owners must be put back as listed in [Locations](/introduction/locations/). Until then, treat the server as one where the panel's account can act as root. |
