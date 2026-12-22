---
title: "Website Terminal"
description: "Open a shell in the browser as a website's own Linux user, inside a sandbox: what you can run, the limits, the idle timeout and who can open it."
lastUpdated: 2026-12-20
---

A website's **Terminal** tab opens a shell in the browser, without an SSH client. The shell runs as the website's own Linux user, in a sandbox, and starts in the website's folder. Use it for `git`, `composer`, `npm`, `wp`, archives, a database dump, or to look at a file.

## Quick start

1. Open **Websites**, open the website and choose the **Terminal** tab.
2. Wait for **Connected**. The line above the terminal names the user the session runs as.
3. Type your commands. **Clear** empties the screen; **Fullscreen** gives the terminal the whole window.

The tab is missing when an administrator turned the website terminal off (see [Turn it on or off](#turn-it-on-or-off)).

## What the shell can reach

- **Your website's folder only.** It holds `public_html`, `logs` and `tmp`. `cd`, `pushd` and `popd` refuse to leave it ("kiwipanel: access denied — you cannot navigate outside your home directory"), and a shell that ends up outside is brought back at the next prompt.
- **The rest of the system is read-only.** `/usr` and `/etc` can be read but not changed. Other websites' and clients' folders are not visible at all.
- **Its own `/tmp`**, private to the session.
- **The network.** `curl`, `wget`, `git`, `composer` and `npm` can download.
- **Your own processes only.** `ps`, `top` and `kill` work on what you started.

## What you can run

The shell finds these commands by name, when they are installed on the server:

- **Files:** `ls`, `cat`, `head`, `tail`, `less`, `more`, `cp`, `mv`, `rm`, `mkdir`, `rmdir`, `touch`, `chmod`, `find`, `wc`, `sort`, `uniq`, `diff`, `file`, `stat`, `du`, `df`, `ln`, `readlink`
- **Text:** `grep`, `sed`, `awk`, `cut`, `tr`, `tee`, `xargs`
- **Editors:** `nano`, `vi`, `vim`
- **Archives:** `tar`, `gzip`, `gunzip`, `zip`, `unzip`, `bzip2`, `bunzip2`, `xz`
- **Network:** `curl`, `wget`, `rsync`
- **Development:** `git`, `node`, `npm`, `npx`, `yarn`, `pnpm`, `php`, `composer`, `python3`, `python`, `pip3`, `pip`, `ruby`, `gem`, `wp`
- **Databases:** `mysql`, `mariadb`, `mysqldump`, `mariadb-dump`
- **Processes and system:** `ps`, `pgrep`, `kill`, `free`, `top`, `htop`
- **Small tools:** `echo`, `printf`, `pwd`, `date`, `whoami`, `id`, `groups`, `printenv`, `hostname`, `uname`, `nproc`, `which`, `basename`, `dirname`, `realpath`, `true`, `false`, `clear`, `reset`, `tput`, `test`, `expr`, `seq`, `md5sum`, `sha256sum`, `base64`

Not included: other shells (`bash`, `sh`, `zsh`), `sudo`, `su`, `ssh`, `scp`, `env` and `systemctl`. `PATH` cannot be changed.

### PHP, Composer and WP-CLI

:::note
Comes with the release after v0.9.53.
:::

- **`php` is the website's own PHP version**, the one on its **PHP** tab, whatever else is on the server. On the command line it has no list of disabled functions: the terminal is already a shell as the website's user, so the list would protect nothing and would stop Composer.
- **`composer` and `wp`** run with that PHP once an administrator has installed them on [Settings › Applications](/settings/applications/#command-line-tools). Until then they answer "Composer is not installed on this server" (or WP-CLI).
- npm keeps its cache in `~/.cache/npm`, which backups leave out, as they leave out Composer's `~/.cache/composer`.

The list makes the shell simpler, but it is not what keeps the server safe: that is the website's own user and the sandbox. Whatever you run, by name or by full path, has only the website user's rights.

### Commands that are stopped

Before a command runs, KiwiPanel checks it against a list of destructive patterns. A match is not run: the terminal shows why and gives you a fresh prompt. The list covers, for example, `rm -rf /` and deleting system folders, formatting or overwriting a disk, fork bombs and commands that fill the disk or memory on purpose, changing the owner or rights of system folders, reading `/etc/shadow`, flood pings and `nc` listeners, killing PID 1 or system services, shell escapes from Python, and the same commands hidden behind `eval`, `base64` or a pipe into a shell.

## Limits

Each session runs with:

- at most **50 processes**;
- at most **256 MB of memory** (it is slowed from 200 MB);
- at most **half of one CPU core**.

A build that needs more (a large `npm install`, for example) may fail or be slow. Run it on your own machine and upload the result, or ask the administrator.

## Idle timeout

A terminal closes after a set time with **nothing typed**. Every key you press starts the count again; output on the screen does not count. When the time runs out, the terminal says so; reload the page to open a new one.

The time is set on [**Settings › General**](/settings/general/), under **Close a terminal after**: **10 minutes** (High Security), **20 minutes** (Recommended, the default) or **45 minutes** (Long Tasks).

A command that runs a long time without your typing (a big download, a long import) ends with the terminal. Pick a longer time first, or run it where it keeps going without a terminal.

## Turn it on or off

**Settings › General › Website terminal** turns website terminals on or off for the whole server. It is on by default.

Turned off, the **Terminal** tab is hidden on every website and the terminal refuses to open, even from a saved link. A terminal already open stays open until it is closed. The rescue terminal is not affected.

## Every session is recorded

Each session, its user, the address it came from and the commands typed are recorded. Administrators read them on **System › Logs › Terminal Sessions** ([System Logs](/features/log/)). Commands that look as if they carry a password (`passwd`, `mysql -p`, `curl -u` and similar) are not recorded.

## The rescue terminal is different

**System › Terminal** is the rescue terminal: a **root** shell for the whole server, with no sandbox and no command list (destructive commands such as `rm -rf /` are still stopped). It is for repairing the server, not for working on a website.

- Only the root administrator can open it, and only with the **rescue token**.
- It locks after 15 minutes without use, and after 60 minutes in all, until the token is entered again.
- The **Website terminal** switch does not turn it off.

See [Rescue Token](/features/rescue-token/).

## Who can do this

- **Administrators** and the **website's owner** can open the website's terminal.
- **Administrators** set the switch and the idle time on **Settings › General**.
- **The root administrator** opens the rescue terminal.

<details>
<summary>For operators: the layers of protection</summary>

Each website terminal is protected by five independent layers. If one fails, the others still hold.

1. **Command check.** Each command line is checked against the destructive patterns above before it reaches the shell.
2. **The website's own Linux user.** Every website has its own user (UID 10000 and up); the shell runs as that user and can touch only what that user owns.
3. **Per-user process limits.** Each website user gets a limits file, `/etc/security/limits.d/kiwi_<user>.conf` (50 processes, 1,024 open files).
4. **A systemd sandbox.** Each session is a transient `systemd-run` service, `kiwi-term-<session>`: system folders read-only, other homes hidden, only the website's folder bound in, a private `/tmp`, no new privileges, no setuid, kernel settings and modules protected, Unix and IP sockets only, and the 50-process, 256 MB and half-a-core limits. On systemd 256 and later, other processes on the server are hidden too. KiwiPanel requires systemd 249 or later.
5. **A locked shell.** The shell's start file keeps `cd` inside the website's folder and makes `PATH`, `SHELL`, `ENV` and `BASH_ENV` read-only. `PATH` holds only the commands listed above, linked from `/var/lib/kiwipanel/terminal-bin`.

</details>

## Troubleshooting

| What you see | What to do |
|---|---|
| There is no **Terminal** tab | The website terminal is turned off: an administrator turns it on in **Settings › General**. |
| "The website terminal is turned off" | The same switch. |
| `command not found` | The command is not in the list above, or not installed on the server. |
| "Composer is not installed on this server" (or WP-CLI) | An administrator installs it on **Settings › Applications**, under **Command-line tools**. |
| "kiwipanel: access denied — you cannot navigate outside your home directory" | The shell stays in the website's folder by design. |
| "Closed after N minutes without typing" | The idle time ran out. Reload the page. |
| A build stops with "Killed" or cannot start more processes | It reached the memory or process limit. |
| The terminal shows **Disconnected** at once | Check that the agent runs: `systemctl status kiwipanel-agent`. Its log is on **System › Logs › Agent Logs**. |
