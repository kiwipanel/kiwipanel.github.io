---
title: "The kiwipanel command"
description: "Every kiwipanel command you run as root on the server, grouped by task, with its important flags and the page that explains it."
lastUpdated: 2026-12-26
---

`kiwipanel` is the command you run on the server, as root, for checks, repairs, recovery, moves and the few things that must not depend on the panel. Nearly everything else is done in the panel.

## Quick start

Open a root shell (SSH, or your provider's console) and run:

```bash
kiwipanel --help            # the list of commands
kiwipanel status            # is the panel running?
kiwipanel check             # services, configuration, ports, folders, security
kiwipanel password          # a new password for the root administrator
```

Every command except `--help` refuses to run without root. `kiwipanel <command> --help` shows a command's own flags.

## The command and its wrapper

`/usr/local/bin/kiwipanel` is a small bash script, not the program itself. It checks that `/opt/kiwipanel/bin/kiwipanel` exists, is executable, is not a link and belongs to `root:root`, then runs it with your arguments. When one of these checks fails it says which and stops, for example `KiwiPanel error: invalid binary ownership: …`.

When the wrapper itself is missing or broken, run the program directly: `/opt/kiwipanel/bin/kiwipanel <command>`. When no KiwiPanel program runs at all, use the bash tool [`kiwi`](/reference/kiwi/).

The greeting shown after an SSH login lists a few of these commands; see [Greetings](/features/greeting/).

## The panel's service

| Command | What it does |
|---|---|
| `kiwipanel status` | Whether the panel's service is running, stopped or failed. |
| `kiwipanel start`, `stop`, `restart` | Starts, stops or restarts the panel's service (`kiwipanel.service`). The agent is not touched. |
| `kiwipanel log` | The panel's service log from the journal. `-n` lines (100), `-f` follow, `--since 1h`, `--until …`. |
| `kiwipanel log install` | The installer's log, `/opt/kiwipanel/logs/install.log`. `-n`, `-f`, `-e` errors only, `-w` warnings only. |
| `kiwipanel log update` | The updater's log, `/var/log/kiwipanel/update.log`. Same flags. |
| `kiwipanel info` | Host name and OS, CPU, disk, memory, network interfaces, the public IP address (asked of `ifconfig.me`), firewall state, the five processes using the most memory, and uptime. |
| `kiwipanel firewall` | The ufw rules as a table. ufw only: on AlmaLinux and Rocky, which use firewalld, it says ufw is not available. |

`kiwipanel log panel` reads `/var/log/kiwipanel.log`, a file the panel does not write, so it says the log was not found. The panel's own log is `/var/log/kiwipanel/panel.log`; read it with `less`, or use `kiwipanel log`. See [Logs](/features/log/) and [Firewall](/features/firewall/).

When the service has failed, `kiwipanel status` prints "Last failure logs:" but not the lines themselves: run `kiwipanel log -n 20`.

## Getting in

| Command | What it does |
|---|---|
| `kiwipanel password` | Asks yes or no, then gives the root administrator a new random password and prints the username and password once. When there is no administrator, it creates one named `kp_` and 8 characters. |
| `kiwipanel passcode rotate` | Makes a new passcode, restarts the panel and prints the new login address. The old address stops working. It does not ask first. |
| `kiwipanel passcode show` | Prints only "Showing KiwiPanel passcode..." today, not the passcode. |

To read the passcode, use `cat /opt/kiwipanel/meta/passcode`. The address `passcode rotate` prints starts with `http://`; the panel answers on `https://`. See [First login](/introduction/web/) and [Reset Admin Password](/features/resetpassword/).

## Accounts and sign-ins

| Command | What it does |
|---|---|
| `kiwipanel panel users` | The panel's accounts: ID, user name, role, status and when each was made. `--json` prints one line of JSON with KiwiPanel's Linux accounts too, never a password hash or an email. |
| `kiwipanel panel signins` | The panel's sign-ins, failed sign-ins and blocked addresses of the last `--days` days (30, from 1 to 90), grouped by account and address, sign-ins first. `--json` prints one line of JSON. |

Both read the panel's database without changing it and work with the panel stopped. [`kiwi inspect`](/system/hacked/) uses them. `--json` and `panel signins` come with the first release after v0.9.56.

## Two-factor sign-in

| Command | What it does |
|---|---|
| `kiwipanel 2fa status [username]` | Who has two-factor sign-in on, how many recovery codes are left, any lock, and accounts whose secret this server cannot read. Never a secret. |
| `kiwipanel 2fa reset <username>` | Turns two-factor sign-in off for that account after you type the username again, and signs out its sessions. When its codes were locked, or a right password was stopped by its code in the last day, it also sets a new password and prints it once; `--keep-password` is refused then. It needs an interactive terminal. |

Both work with the panel stopped. `kiwipanel password` leaves two-factor sign-in on and says so. Since v0.9.54. See [Two-factor sign-in](/users/two-factor/).

## Rescue token

| Command | What it does |
|---|---|
| `kiwipanel rescue-token rotate` | Makes a new rescue token and shows it once. The old token, every unlock made with it, and every open rescue terminal end at once. It needs an interactive terminal and refuses to run inside the panel's rescue terminal. |
| `kiwipanel rescue-token status` | Says whether a token is set. A token is never shown again. |

See [Rescue Token](/features/rescue-token/).

## Turning the web interface off

| Command | What it does |
|---|---|
| `kiwipanel maintain lock` | Every panel page answers 503 "KiwiPanel is temporarily unavailable (maintenance mode)". The services keep running. |
| `kiwipanel maintain unlock` | The panel answers again. |

The message after `lock` says to run `kiwipanel show` to undo it; that command does not exist. Use `kiwipanel maintain unlock`. See [Lock mode](/features/lockmode/).

## Health and support

| Command | What it does |
|---|---|
| `kiwipanel check` | Runs the health scan from the shell, one line per check, then the release verification. Exits with an error below 50 %. Works when the panel is down. |
| `kiwipanel check --json` | The same as JSON, for scripts. |
| `kiwipanel check --fix` | Also tries repairs. Read the caution below first. |
| `kiwipanel support generate` | A support token for 4 hours, and the address to send to the person helping you. |
| `kiwipanel support status` | The current token, when it ends, and its file. |
| `kiwipanel support revoke` | Ends the token now. |

:::caution[`check --fix` can break the panel]
`--fix` starts the panel, MariaDB, Redis or OpenLiteSpeed when they are stopped, even if you stopped them on purpose. When `/opt/kiwipanel/config/kiwipanel.toml` does not parse, it moves it to `kiwipanel.toml.bak` and writes a minimal file in its place that does not hold your settings and that the panel cannot read. Folders it creates belong to root. When `kiwipanel` is not on the path, it replaces `/usr/local/bin/kiwipanel` with a link. Run the plain `kiwipanel check` first and fix what it reports yourself.
:::

The support address always names port 8443. See [Health Scan](/features/health/#from-the-command-line) and [Support tokens](/features/health/#support-tokens).

## Watched services

| Command | What it does |
|---|---|
| `kiwipanel service status` | The state of every service the watchdog watches. |
| `kiwipanel service restart <service>` | Restarts one through the agent and waits until it is active. |
| `kiwipanel service reset-breaker <service>` | Lets the watchdog restart a service again after it gave up. Needs the panel running. |

`<service>` is `lsws`, `mariadb` or a PHP version such as `lsphp83`. See [Self-healing](/features/selfheal/).

## Repairs

These go through the agent, so `kiwipanel-agent` must be running. Each takes `--check-only` to report without changing anything: run that first.

| Command | What it does |
|---|---|
| `kiwipanel repair lsws` | Puts KiwiPanel's include line back into OpenLiteSpeed's `httpd_config.conf` when it is missing. |
| `kiwipanel repair vhosts` | Fixes the websites' OpenLiteSpeed configuration: broken vhosts, stale or duplicate listener lines, leftover vhost folders. A document root owned by root is named for you to fix by hand. |
| `kiwipanel repair vhosts --remove-leftover <name>` | Removes one vhost that no website of the panel holds (the health check `kiwipanel:orphan_vhosts` names them). A name a website holds, or one of KiwiPanel's own, is refused. |
| `kiwipanel repair linux-users` | Compares the panel's website Linux users with the system: creates the missing ones again, and **deletes** accounts in KiwiPanel's range that the panel no longer knows, with their home folders. |

See [Locations](/introduction/locations/) for where these files live.

## Updates

| Command | What it does |
|---|---|
| `kiwipanel panel version` | The installed version and its source commit. |
| `kiwipanel panel update` | Asks GitHub whether a newer KiwiPanel exists. It installs nothing: apply it on **Updates › KiwiPanel Updates** (the message still says "Dashboard > System > Update"). |
| `kiwipanel panel readiness` | Five checks, each PASS or FAIL: the configuration, the panel answering, MariaDB, OpenLiteSpeed, and an administrator in the database. Exits 1 when one fails. |
| `kiwipanel component update-lsphp <family>` | Updates one installed PHP version, such as `lsphp83`. Afterwards press **Activate Workers** on **Updates › PHP Updates**; do not restart the web server, although the help text says so. |

See [Updating KiwiPanel](/features/update/) and [PHP updates](/features/update-php/#from-the-command-line), which also says why to prefer the page for PHP.

## KiwiPanel's own state

| Command | What it does |
|---|---|
| `kiwipanel panel backup` | Makes a copy of KiwiPanel's own state now (asks the agent). |
| `kiwipanel panel backup list` | The copies, newest first: when, why, version, what they hold. |
| `kiwipanel panel backup show <copy>` | One copy in full. |
| `kiwipanel panel backup check <copy>` | Verifies a copy. Changes nothing. |
| `kiwipanel panel restore <copy>` | Puts KiwiPanel's own state back. `--only <path>` (repeatable) for single files or folders, `--yes` (`-y`) to skip typing `restore`. |
| `kiwipanel panel restore undo` | Puts back what the last restore replaced. |

`<copy>` is a name from the list, a unique start of one, `newest`, `newest-daily`, `before-update`, or the path of a copy brought back from elsewhere. When this command does not run, `kiwipanel-agent state restore <copy>` does the same restore; when neither runs, put the release's binaries back and run [`kiwi fix`](/reference/kiwi/). See [Restore KiwiPanel](/features/backup-restore/#restore-kiwipanel).

## Off-server copies

| Command | What it does |
|---|---|
| `kiwipanel offsite backup-key` | The encryption state of the off-server copies. |
| `kiwipanel offsite backup-key --new` | Makes the first backup decryption key, shows it once, and asks you to paste it back. Needs an interactive terminal. |
| `kiwipanel offsite backup-key --use <file>` | Confirms the key made at install, or sets up a key you already have (a reinstalled or replacement server). `-` reads it from standard input. |
| `kiwipanel offsite backup-key --check <file>` | Says whether that backup key file holds this server's key. |
| `kiwipanel offsite backup-key --replace` | A new key in place of a lost one. Copies made until now can then never be opened. |
| `kiwipanel offsite backup-key --off`, `--on` | Turns encryption of new copies off, or back on with the same key. |
| `kiwipanel offsite bring-back <copy>` | Brings one copy back from a place. `--place <id>`, `--key-file <file>`, `--unauthenticated` for a copy made before the server had a key. |

Run as root, these need no rescue unlock, and the key goes from your terminal to the agent without passing through the panel. See [The backup decryption key](/backups/decryption-key/) and [Bring a copy back](/features/restore-off-server/#bring-a-copy-back-while-the-server-still-runs).

## Moving a server

On the server being moved away:

| Command | What it does |
|---|---|
| `kiwipanel migrate prepare-move` | Holds its WordPress websites, backs every website and KiwiPanel itself up, and waits until a place proves every copy. `--place`, `--only <domains>`, `--yes`, `--status`, `--cancel`, `--wait` (6 hours). |
| `kiwipanel migrate prepare-move --direct --peer-key <file>` | A move straight to the new server over SSH, with no storage in between. `--host`, `--port`, `--have-key-file`, `--extend` (14 more days). |
| `… --online`, then `--switch` | Keeps the websites serving during the copy and holds them only at the switch. `--estimate` measures the switch first; `--cancel-switch` ends its holds. |
| `… --copies-on-request`, `--whole-copies` | Two ways of sending a direct move's copies. Since v0.9.52. |

On the new server:

| Command | What it does |
|---|---|
| `kiwipanel migrate public-key` | Prints this server's SSH public key, for the old server's direct move. |
| `kiwipanel migrate inspect` | Shows what a move would carry from the old server's folder. Changes nothing. |
| `kiwipanel migrate owners` | Brings the old plans and website owners here. A dry run unless `--apply`. |
| `kiwipanel migrate websites` | Imports the old websites, each to its owner here. A dry run unless `--apply`. `--only <domains>`, `--owner <username>` to put them all under one client, `--allow-owner`, `--retry-failed`. |
| `kiwipanel migrate finish` | Prints the move's report: what came, what did not, what to do next. |

The new server's commands read the old folder with `--server srv-…`, `--key-file <file>` (or `-` to paste it), and `--place <id>`, `--place-file <file>` for a place this server never saved, or `--line kiwimove://…` for a direct move. `--compromised` carries no password hash, database password or certificate. See [Move a server here](/migrate/move-server-here/), [Move this server away](/migrate/move-server-away/) and [A direct move](/migrate/direct-move/).

## Server hardening and disguise

| Command | What it does |
|---|---|
| `kiwipanel mask ols`, `nginx`, `apache`, `cf`, `windows` | Replaces the page shown on the server's bare IP address with a decoy. See [Masking](/features/masking/). |
| `kiwipanel mask php` | Writes a PHP test page (`index.php`, "Welcome to KiwiPanel") into the same folder. It is not a disguise. |
| `kiwipanel harden kernel check` | Compares kernel settings with KiwiPanel's baseline. Changes nothing. |
| `kiwipanel harden kernel apply` | Writes the baseline to `/etc/sysctl.d/99-kiwipanel-kernel-hardening.conf` and loads it. |
| `kiwipanel harden kernel rollback` | Removes that file. Values already loaded stay until a reboot. |

See [Kernel hardening](/advanced/harden/).

## Who can do this

Root on the server, in a shell over SSH or the provider's console. Being an administrator in the panel gives no access to these commands.

## Troubleshooting

| You see | What to do |
|---|---|
| `this command must be run as root` | Become root with `su -` and run it again. `sudo kiwipanel` fails on servers whose sudo path leaves out `/usr/local/bin` (AlmaLinux and Rocky by default): use `sudo /usr/local/bin/kiwipanel …` there. |
| `kiwipanel: command not found` | Run `/opt/kiwipanel/bin/kiwipanel <command>`, or use [`kiwi`](/reference/kiwi/). |
| `KiwiPanel error: invalid binary ownership: root:root` | The wrapper was rewritten by `kiwi reinstall`. Run `/opt/kiwipanel/bin/kiwipanel` directly; see [kiwi](/reference/kiwi/#troubleshooting). |
| `kiwipanel passcode show` prints no passcode | Run `cat /opt/kiwipanel/meta/passcode`. |
| `kiwipanel log panel` says the log was not found | Read `/var/log/kiwipanel/panel.log`, or run `kiwipanel log`. |
| `cannot connect to agent` | Start it: `systemctl start kiwipanel-agent`, then `systemctl status kiwipanel-agent`. |
| `kiwipanel service reset-breaker` fails | It needs the panel: `kiwipanel start`. |
| `kiwipanel firewall` says ufw is not available | On AlmaLinux and Rocky, run `firewall-cmd --list-all`. |
| The panel stopped working after `kiwipanel check --fix` | Put `/opt/kiwipanel/config/kiwipanel.toml.bak` back over `kiwipanel.toml`, then `kiwipanel restart`. |
