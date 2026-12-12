---
title: "Performance"
description: "Change the server's kernel parameters on Settings › Performance: presets, the preview, the 30-second safety timer, and what an undo really puts back."
lastUpdated: 2026-12-12
---

**Settings › Performance** changes a short list of Linux kernel parameters, with a preview and a 30-second timer that undoes the change unless you confirm it.

Which values to choose, what each preset sets and which other settings change speed are explained in [Optimization](/advanced/optimization/). This page covers how a change is made and undone.

## Quick start

1. Open **Settings › Performance**. The page is titled **Kernel Parameters**.
2. Choose a preset under **Presets**, or edit fields in the **Memory**, **Network** and **Filesystem** cards. A field you change is marked **Changed**; **Reset** puts back the values the page opened with.
3. Press **Apply Changes**. A window shows **Preview of changes:**, one line per parameter as `old → new`.
4. Press **Apply Change (30s timer)**. The change is made at once, and a countdown starts: **Auto-revert in:**.
5. Check that the server and your websites still answer, then press **Confirm — Keep Change**. The window says **Change Confirmed**.

If you do nothing, the window says **Timer Expired — Auto-Reverted** when the countdown ends. **Revert Now** undoes it before then (**Change Reverted**). **Cancel** in the preview changes nothing.

## What the page changes

| Card | Parameters |
|---|---|
| **Memory** | `vm.swappiness`, `vm.overcommit_memory`, `vm.overcommit_ratio` |
| **Network** | `net.core.somaxconn`, `net.ipv4.tcp_max_syn_backlog`, `net.ipv4.tcp_tw_reuse`, `net.ipv4.ip_local_port_range` |
| **Filesystem** | `fs.file-max`, `fs.inotify.max_user_watches` |

Each field has a safe range; a value outside it is refused with "out of safe range". Only these parameters can be changed here.

A preset only fills in the fields. The **default** preset fills in common Linux values for the memory and network parameters; it does not touch the filesystem ones and does not remove KiwiPanel's file.

## Where the values go

Applying a change writes the parameters to `/etc/sysctl.d/99-kiwipanel.conf` (adding to what is already there) and reloads every sysctl file with `sysctl --system`. The values survive a reboot.

When `vm.swappiness` is set here, KiwiPanel removes it from the swap settings' file (`/etc/sysctl.d/99-kiwipanel-swap.conf`, written by **Settings › Server**), so this page's value is the one that counts. See [Swap Memory](/features/settingserver/#swap-memory).

A value in `/etc/sysctl.conf`, or in a file that sorts after `99-kiwipanel.conf`, wins over this page. See [Optimization](/advanced/optimization/#where-the-values-are-kept).

## What an undo puts back

An undo (the timer, or **Revert Now**) puts `99-kiwipanel.conf` back as it was before the change, or removes it if there was none, and runs `sysctl --system` again.

That restores the **file**, not every running value:

- A parameter the old file already set goes back to its old value at once.
- A parameter the old file did not set, and no other sysctl file sets, **keeps the new value** in the running kernel until the server restarts. On the first change ever made here, that is every parameter you changed.
- A `vm.swappiness` line removed from the swap settings' file is not put back.

To be sure the old values are live, restart the server after an undo, or set the old values here and confirm them. The current values each card shows are read from the running kernel.

## Who can do this

Administrators. A demo account can look at the page but cannot apply anything. Kernel hardening, a different set of parameters, is a root command: see [Kernel Hardening](/advanced/harden/).

## Troubleshooting

| Problem | What to do |
|---|---|
| "out of safe range" | The value is outside the range KiwiPanel allows for that parameter. Pick a value inside it. |
| After an undo, a card still shows the new value | The old file did not set that parameter. Restart the server, or set the value you want and confirm it. |
| The value goes back after a reboot | Another file sets the parameter later: look in `/etc/sysctl.conf` and `/etc/sysctl.d/` (`grep -r <name> /etc/sysctl.conf /etc/sysctl.d/`). |
| `vm.swappiness` on **Settings › Server** no longer matches | This page's value replaced it. Set swappiness in one place only. |
| The page lost the countdown (browser closed) | The timer runs on the server: without a confirmation, the change is undone 30 seconds after it was applied. |
