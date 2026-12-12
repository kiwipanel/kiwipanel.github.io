---
title: "Greetings"
description: "The system summary KiwiPanel prints when root logs in over SSH: what it shows, who sees it, and how to turn it off."
lastUpdated: 2026-12-12
---

When you log in to the server as root over SSH, KiwiPanel prints a short summary of the server's state before the prompt.

![The KiwiPanel System Information summary after an SSH login](/static/greeting.png)

## What it shows

- **Version**: the installed KiwiPanel version.
- **Service**: whether the panel's service is running, and for how long.
- **Uptime**, **Load Avg**, **IP Address** (the server's first address) and **Installed** (the date KiwiPanel was installed).
- **Memory**, **Disk** (the root filesystem) and **Swap** (only when the server has swap), each with a bar: green below 60%, yellow below 80%, red from 80%.
- Warnings when memory or disk use is above 90%, when disk use is above 80%, and when the panel's service is not running.
- The output of `kiwipanel status`, then a few quick commands.

The quick commands list `kiwipanel hide` to hide the web interface. That command does not exist: use `kiwipanel maintain lock` (see [Lock Mode](/features/lockmode/)). Type `kiwipanel` alone for the whole list of commands, or see [the kiwipanel command](/reference/cli/).

## Who sees it

Only root (the panel's own account `kiwipanel` would too, but it has no login shell), and only in an interactive shell: an SSH login or a console login that starts a login shell. Other users, scripts, `scp` and commands run with `ssh host '<command>'` do not get it.

The summary is the file `/etc/profile.d/kiwipanel.sh`, which the installer writes.

## The distribution's own login message

The installer turns off the message your distribution normally shows at login, so the summary replaces it:

- On Debian and Ubuntu, it removes the execute bit from every script in `/etc/update-motd.d/`.
- On AlmaLinux, Rocky Linux and RHEL, it empties `/etc/motd` and `/etc/issue`.

## Turn it off

Remove the file, as root:

```bash
rm /etc/profile.d/kiwipanel.sh
```

The next login shows no summary. To get the distribution's message back on Debian and Ubuntu:

```bash
chmod +x /etc/update-motd.d/*
```

On AlmaLinux, Rocky Linux and RHEL, the old text of `/etc/motd` and `/etc/issue` is gone; write your own if you want one.

## Who can do this

Root on the server.

## Troubleshooting

| Problem | What to do |
|---|---|
| No summary after logging in | You are not root, or the shell is not interactive. Check that `/etc/profile.d/kiwipanel.sh` exists. |
| Login is slow | The summary runs a few commands, `kiwipanel status` among them. Remove the file if that bothers you. |
| `kiwipanel hide` is an unknown command | Use `kiwipanel maintain lock`. |
| **Service** shows Stopped | The panel's service is not running. Run `kiwipanel status`, then `kiwipanel log -n 20`. |
