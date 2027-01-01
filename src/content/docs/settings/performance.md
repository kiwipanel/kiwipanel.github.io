---
title: "Performance"
description: "Settings › Performance: MariaDB sized for the server's memory (show, raise, undo), and the kernel parameters with their preview, 30-second safety timer and undo."
lastUpdated: 2027-01-01
---

**Settings › Performance** has two parts: the **Server size** card, which sizes MariaDB for the server's memory, and the **Kernel parameters** cards, which change a short list of Linux kernel parameters with a preview and a 30-second timer that undoes the change unless you confirm it.

## Server size

KiwiPanel works out, from the server's memory, how much MariaDB should keep for its buffer pool (the memory it keeps the websites' data in). A new server gets that figure when it is installed. On a server that already runs, the card shows the figure and offers it; nothing is changed by itself.

| Server memory | Buffer pool |
|---|---|
| 1 GB, 2 GB | 256 MB |
| 3 GB | 512 MB |
| 4 GB | 768 MB |
| 8 GB | 2 GB |
| 16 GB | 4 GB |
| 32 GB | 9 GB |

![The Server size card on Settings › Performance, after an undo: the line Done: MariaDB's buffer pool is 256 MB (without a restart), it was 768 MB; then the rows MariaDB buffer pool, now 256 MB, for a server of this size 768 MB, with the button Raise to 768 MB; MariaDB log file, 96 MB and 192 MB; PHP memory, all websites, highest at one moment 9 MB, about 1.9 GB; Kept for the system, 869 MB](/static/performance_server_size.png)

The card's rows:

- **MariaDB buffer pool** and **MariaDB log file**: what runs now, and the figure for a server of this size.
- **PHP memory, all websites**: the most all websites' PHP used at one moment in the last 7 days, beside an estimate of what PHP has room for. The estimate is not a limit. A warning shows when PHP was seen to use more than the estimate, or when the system ended a program because the server ran out of memory.
- **Kept for the system**: what is left for the system, KiwiPanel, the web server and the file cache.

### Raise, and undo

1. Press **Raise to …**. A window shows the figures: the new pool, MariaDB's own memory beside it, the most every allowed connection could take at once (an upper bound, not a forecast), and the server's memory. It also says whether MariaDB restarts.
2. Confirm. On current MariaDB versions the pool grows without a restart. Where MariaDB cannot do that it is restarted: usually a few seconds, during which websites wait.
3. **Undo (back to …)** puts the previous settings back, the same way.

If MariaDB does not start with the new settings, KiwiPanel puts the previous settings back, starts MariaDB again, and says "the previous settings are back" only once MariaDB answers.

### What is offered, and what is not

- **Only a raise**, and never more than the data needs: a server with 300 MB of data is not offered a 2 GB pool. The card then says the data already fits.
- **Never into what PHP was seen to use.**
- **A value you set yourself is left alone.** If MariaDB's own files name a buffer pool that KiwiPanel did not write, the card says "Set by hand" and offers nothing.
- **A server that got smaller** (a resized virtual server) is offered a lower pool. This is the only lowering ever offered, and only for a pool KiwiPanel itself set.
- On a server too small for a database and PHP to both have room (about 1 GB), the pool stays at 256 MB and the card says so.

KiwiPanel writes its figure to `zz-kiwipanel-tuning.cnf` in MariaDB's settings folder (`/etc/my.cnf.d` or `/etc/mysql/mariadb.conf.d`). To use your own value, put it in a file of your own in that folder whose name sorts after it, or remove KiwiPanel's file.

### From the command line

As root:

```bash
kiwipanel tune          # show the server's size, the figures and what is set
kiwipanel tune apply    # apply what is offered
kiwipanel tune undo     # put the previous settings back
```

## Kernel parameters

Which values to choose, what each preset sets and which other settings change speed are explained in [Optimization](/advanced/optimization/). The rest of this page covers how a change is made and undone.

### Quick start

1. Open **Settings › Performance** and go to **Kernel parameters**.
2. Choose a preset under **Presets**, or edit fields in the **Memory**, **Network** and **Filesystem** cards. A field you change is marked **Changed**; **Reset** puts back the values the page opened with.
3. Press **Apply Changes**. A window shows **Preview of changes:**, one line per parameter as `old → new`.
4. Press **Apply Change (30s timer)**. The change is made at once, and a countdown starts: **Auto-revert in:**.
5. Check that the server and your websites still answer, then press **Confirm — Keep Change**. The window says **Change Confirmed**.

If you do nothing, the window says **Timer Expired — Auto-Reverted** when the countdown ends. **Revert Now** undoes it before then (**Change Reverted**). **Cancel** in the preview changes nothing.

### What the page changes

| Card | Parameters |
|---|---|
| **Memory** | `vm.swappiness`, `vm.overcommit_memory`, `vm.overcommit_ratio` |
| **Network** | `net.core.somaxconn`, `net.ipv4.tcp_max_syn_backlog`, `net.ipv4.tcp_tw_reuse`, `net.ipv4.ip_local_port_range` |
| **Filesystem** | `fs.file-max`, `fs.inotify.max_user_watches` |

Each field has a safe range; a value outside it is refused with "out of safe range". Only these parameters can be changed here.

A preset only fills in the fields. The **default** preset fills in common Linux values for the memory and network parameters; it does not touch the filesystem ones and does not remove KiwiPanel's file.

### Where the values go

Applying a change writes the parameters to `/etc/sysctl.d/99-kiwipanel.conf` (adding to what is already there) and reloads every sysctl file with `sysctl --system`. The values survive a reboot.

When `vm.swappiness` is set here, KiwiPanel removes it from the swap settings' file (`/etc/sysctl.d/99-kiwipanel-swap.conf`, written by **Settings › Server**), so this page's value is the one that counts. See [Swap Memory](/features/settingserver/#swap-memory).

A value in `/etc/sysctl.conf`, or in a file that sorts after `99-kiwipanel.conf`, wins over this page. See [Optimization](/advanced/optimization/#where-the-values-are-kept).

### What an undo puts back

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
