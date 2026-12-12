---
title: "System Updates"
description: "Update the operating system's packages from the panel, and know what the run leaves alone and when the server needs a restart."
lastUpdated: 2026-12-12
---

**Updates › System Updates** installs the operating system's pending package updates (apt on Debian and Ubuntu, dnf on AlmaLinux and Rocky Linux) from the panel.

## Quick start

1. Take a snapshot of the server at your provider if you can.
2. Open **Updates › System Updates**. The **Pending updates** card asks the package manager what is waiting; this can take a minute.
3. Press **Check for updates** to refresh the package lists first.
4. Press **Apply all updates** (or **Security only**) and confirm. The run can take several minutes, and services may restart.
5. Read the **Last run** card: **Done** or **Failed**, a message, and the packages **Not updated**.
6. If a **Reboot required** badge appears next to the title, restart the server when it suits you.

## The list

Each pending update shows the **Package**, the **Installed** and **Available** versions, and its **Type**:

- **Security**: comes from a security source (Debian and Ubuntu) or is listed as a security update by dnf (AlmaLinux and Rocky).
- **Regular**: any other update.
- **Own page**: OpenLiteSpeed. It is never updated here: see below.

The button labels count the updates: **Apply all updates (N)** and **Security only (N)**. OpenLiteSpeed is not counted. When nothing waits, the page says "The system is up to date."

## What a run does

**Apply all updates** installs every pending update. **Security only** is meant to install only security updates:

- On **AlmaLinux and Rocky**, it does: the run is `dnf update --security`.
- On **Debian and Ubuntu**, it installs **every** pending update, exactly like **Apply all updates**. Choose your moment accordingly.

How each family runs it:

| | Debian and Ubuntu | AlmaLinux and Rocky |
|---|---|---|
| Command | `apt-get upgrade -y` | `dnf update -y --nobest` |
| Changed configuration files | Your version is kept | dnf's own rules |
| A package that needs new dependencies, or whose newest build cannot be installed | Kept back, listed under **Not updated** | Stays at its version, listed under **Not updated** |

Before it starts on Debian and Ubuntu, the run checks that no package was left half-installed. If one was, it stops with "dpkg reports unfinished packages; run `dpkg --configure -a` first. Nothing was changed".

A run that has not finished after 15 minutes is stopped. You can leave the page: reload it and the **Last run** card shows the run still going, or how it ended.

## What the run leaves alone

**OpenLiteSpeed** is updated only on **Updates › OpenLiteSpeed Updates**, which checks every website after the update and goes back to the previous version on failure:

- On Debian and Ubuntu, the run holds the `openlitespeed` package for its own duration and lifts the hold at the end. A hold you set yourself is kept.
- On AlmaLinux and Rocky, the run excludes `openlitespeed*` for its own command.

When a newer OpenLiteSpeed waits, it is listed under **Not updated** with a link to its page. After every run, KiwiPanel checks OpenLiteSpeed again, since a package it depends on may have changed. See [Updating OpenLiteSpeed](/features/update-ols/).

**PHP (lsphp) and MariaDB** packages are protected by the installer: held with `apt-mark hold` on Debian and Ubuntu, excluded in dnf's configuration on AlmaLinux and Rocky. A system update does not change them. On Debian and Ubuntu they can still appear in the pending list; the run leaves them as they are. PHP is updated on **Updates › PHP Updates**: see [Updating PHP](/features/update-php/).

**One update at a time.** A system update, a PHP update, an OpenLiteSpeed update and a KiwiPanel update never run together. Starting one while another runs is refused with "another update is running".

## When to restart the server

The **Reboot required** badge appears when the system says so:

- Debian and Ubuntu: the file `/var/run/reboot-required` exists (a new kernel or core library was installed).
- AlmaLinux and Rocky: `needs-restarting -r` says so. If that command is not installed, the badge never appears.

The badge links to **Settings › Server**, where you restart the server or schedule a restart. See [Server uptime and reboots](/features/settingserver/#server-uptime-and-reboots). Every website is away for a minute or two during the restart.

## Who can do this

Administrators. A demo account can see the list but cannot check or apply updates.

## Troubleshooting

| Problem | What to do |
|---|---|
| "another update is running" | A PHP, OpenLiteSpeed or KiwiPanel update is running. Wait for it, then try again. |
| "dpkg reports unfinished packages…" | An earlier install was interrupted. In a root shell, run `dpkg --configure -a`, then apply again. |
| **Failed**, with a reason from the package manager | Read the message and **Package manager output**. A common reason is a full disk, for example a small `/boot`. Free space and apply again. |
| A package stays under **Not updated** on Debian or Ubuntu | `apt-get upgrade` does not install updates that need new packages. Install it in a root shell, for example `apt-get install <package>`. |
| **Security only** installed everything | That is what it does on Debian and Ubuntu today. |
| OpenLiteSpeed was not updated | By design. Use **Updates › OpenLiteSpeed Updates**. |
| **Reboot required** stays after a restart | Reload the page. If it remains, another update since needs a restart. |
| The list takes a long time to load | The page asks the package manager directly. Wait, or press **Check for updates** to retry. |
