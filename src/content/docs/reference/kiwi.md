---
title: "The kiwi rescue tool"
description: "kiwi, the bash tool at /usr/local/bin/kiwi: diagnose the panel when it does not open, repair binaries copied by hand, and take a first look after a break-in."
lastUpdated: 2026-12-26
---

`kiwi` is a bash script for the day the `kiwipanel` program or the panel is broken: it shows what is wrong, repairs binaries copied by hand, and takes a first look when the server may have been hacked.

## Quick start

As root:

```bash
kiwi                       # the list of commands
kiwi status                # what works and what does not, and what to try
kiwi logs 100              # the panel's and the agent's last 100 log lines
```

`kiwi` refuses to run without root.

## Restoring KiwiPanel's own state

`kiwi` has no restore (removed in kiwi 1.5.0, the first release after 0.9.56). Use the first of these that runs:

1. `kiwipanel panel restore <copy>`, normally. See the [`kiwipanel` command](/reference/cli/#kiwipanels-own-state).
2. `kiwipanel-agent state restore <copy>`, when the `kiwipanel` program is broken.
3. When neither program runs, put the release's binaries back (download them into `/opt/kiwipanel/bin`, then `kiwi fix`), then step 1.
4. The manual steps in `README-RESTORE.txt` inside every copy.

The whole ladder is in [When the `kiwipanel` command itself is broken](/features/backup-restore/#when-the-kiwipanel-command-itself-is-broken).

`kiwi` lives at `/usr/local/bin/kiwi`. The agent keeps it current: each time the agent starts, and every minute, it writes its own copy over the file when the file differs. A change you make to the file is undone.

## Diagnostics

| Command | What it does |
|---|---|
| `kiwi status` | One line, Healthy, Degraded or Unhealthy, then a full report: installation, OS and memory, the panel's service, the agent, OpenLiteSpeed, MariaDB and the agent's socket, the wrapper, the configuration, the program, folder owners, the panel's port (from its configuration), 443 and 80 and the firewall, the processes, disk space and the tools it needs. It goes on to the end when something fails. |
| `kiwi logs [N]` | The panel's and the agent's last N journal lines together (50). |
| `kiwi version` | The installed KiwiPanel version and the tool's own version. |
| `kiwi paths` | Where KiwiPanel's files are: programs, services, configuration, database, data key, logs, the agent's socket, the panel's certificate, update state and backups. |
| `kiwi users` | The panel's accounts: ID, user name, role, status and when each was made. It reads the database without changing it and works with the panel stopped. The same as `kiwipanel panel users`. |
| `kiwi db` | The panel database's size and mode, and SQLite's integrity check when `sqlite3` is installed (it says so when it is not, as on AlmaLinux). The check reads the database without writing anything beside it. |
| `kiwi space` | Where the disk space went: each filesystem, then the website and database backups, KiwiPanel's own copies, uploads in progress, MariaDB's data, `/var/log`, the journal and the five largest website folders, with where to free space. A full disk is the usual reason the panel, MariaDB or OpenLiteSpeed stop. |
| `kiwi verify` | Compares the two binaries, and from kiwi 1.5.0 the installed `kiwi` itself, with the SHA-256 checksums published with the installed release on GitHub, and prints both. It finds a cut or damaged file, a test build installed by hand, or an update that did not finish. Someone who took root could change `kiwi` too, so to be sure, compare the printed hashes with the release page from another computer. |
| `kiwi report` | Writes `/root/kiwi-report-<time>.txt` (only root can read it) to send when you ask for help: versions, `kiwi status`, `kiwipanel check`, the update's state and the last 200 lines of the panel and the agent. IP addresses, email addresses, the host name, links (the panel's holds its passcode), support tokens and user names are masked, and request lines are left out. Website names stay: read it before you send it. |

The panel's certificate is `/opt/kiwipanel/ssl/panel/kiwipanel.crt`. Read its end date with `openssl x509 -enddate -noout -in /opt/kiwipanel/ssl/panel/kiwipanel.crt`. A website's certificate is on its **SSL** tab.

## Locked out of the panel

| Command | When |
|---|---|
| `cat /opt/kiwipanel/meta/passcode` | You forgot the end of the panel's address, `https://<server>:8443/<passcode>`. (`kiwipanel passcode show` prints no passcode.) |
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
| `kiwi reinstall` | Restarts the agent, which writes the CLI wrapper, `kiwi` itself and its scripts again from its own release, then checks that `kiwipanel` runs. |
| `kiwi fix` | For binaries you copied by hand (SFTP, scp) into `/opt/kiwipanel/bin`: checks each one is a Linux program that runs (a cut upload is refused), makes both and their folder `root:root 0755`, points `/usr/local/bin/kiwipanel-agent` at the agent again, puts `/run/kiwipanel` back to `root:kiwisecure`, reloads systemd and enables both units (from kiwi 1.5.0), then restarts the agent and the panel and prints both versions. When a binary fails the check, nothing is restarted. |

Servers on KiwiPanel 0.9.55 or older still have the earlier `kiwi` until they update: there `kiwi fix` gave `/run/kiwipanel` to the panel (and wrote `/etc/tmpfiles.d/kiwipanel.conf` doing so at every boot), `kiwi cleanup` (removed since) deleted every service's journal entries older than 7 days, `kiwi reinstall` wrote a wrapper that refuses the program, and `kiwi users` failed. Update before using them; the new `kiwi fix` removes that tmpfiles entry. kiwi 1.4.0 and older also had `kiwi backup list|check`, `kiwi restore`, `kiwi errors` (which printed nothing: the panel never logs at error priority), `kiwi monitor`, `kiwi network`, `kiwi wrapper` and `kiwi fix-service`, all removed in kiwi 1.5.0.

## Who can do this

Root on the server, in a shell over SSH or the provider's console.

## Troubleshooting

| You see | What to do |
|---|---|
| `You should use kiwi as root` | Become root with `su -` and run it again. |
| `kiwi: command not found` | Restart the agent (`systemctl restart kiwipanel-agent`): at each start it writes the tool back to `/usr/local/bin/kiwi`. |
| `kiwi status` says Unhealthy or Degraded | The panel is not running, or not answering on its port. Read the rest of the report, run `kiwi logs`, then `kiwi restart`. |
| `kiwipanel panel restore` says `an unfinished restore by an older kiwi` | A restore by kiwi 1.4.0 or older was cut off and may have replaced some files. Run that kiwi's `restore undo` (kiwi 1.4.0 is `bin/kiwi` in release v0.9.56's `kiwipanel-scaffold.zip`, run as `/bin/bash -p kiwi restore undo`), or move the folder it names aside to restore over it. |
| `invalid binary ownership: root:root` from `kiwipanel` | An earlier `kiwi reinstall` rewrote the wrapper. Run `systemctl restart kiwipanel-agent`: the agent writes its own wrapper back within a minute anyway. |
| You ran `kiwi fix` on 0.9.55 or older | Update, then run `kiwi fix` again: it puts `/run/kiwipanel` back to `root:kiwisecure` and removes the old tmpfiles entry. |
