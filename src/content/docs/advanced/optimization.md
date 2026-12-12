---
title: "Optimization"
lastUpdated: 2026-12-12
---

Tune the server's kernel for web traffic on **Settings › Performance**, and know which other settings change how fast your websites run.

## Quick start

1. Open **Settings › Performance** (the page is titled **Kernel Parameters**).
2. Open **Presets** and choose **web optimized**. The fields fill in; nothing is applied yet.
3. Press **Apply Changes** and read the preview of each change.
4. Apply it, check that the server and your websites still answer, then confirm within 30 seconds. Without a confirmation, the previous settings file comes back by itself (see [Performance](/settings/performance/) for what that does and does not undo).

## Kernel parameters

The page shows the server's current value of each parameter it manages, in three cards:

- **Memory**: `vm.swappiness`, `vm.overcommit_memory`, `vm.overcommit_ratio`
- **Network**: `net.core.somaxconn`, `net.ipv4.tcp_max_syn_backlog`, `net.ipv4.tcp_tw_reuse`, `net.ipv4.ip_local_port_range`
- **Filesystem**: `fs.file-max`, `fs.inotify.max_user_watches`

Each field has a safe range, and a value outside it is refused. A changed field is marked **Changed**; **Reset** puts back the values you started from.

### Presets

| Preset | What it sets |
|---|---|
| **default** | The usual Linux values: swappiness 60, somaxconn 4096, SYN backlog 1024, `tcp_tw_reuse` 2, ports 32768–60999 |
| **web optimized** | Swappiness 10, somaxconn and SYN backlog 65535, `tcp_tw_reuse` 1, ports 1024–65535, `fs.file-max` 2097152, inotify watches 524288 |
| **high traffic** | Web optimized, plus swappiness 1 and `vm.overcommit_memory` 1 |

A preset only fills the fields: press **Apply Changes** to use them. **web optimized** suits most servers. **high traffic** lets programs ask for more memory than the server has, so a server short of memory may kill a process instead of refusing it; use it only on a server with memory to spare.

### Where the values are kept

KiwiPanel writes the values to `/etc/sysctl.d/99-kiwipanel.conf` and loads every sysctl file with `sysctl --system`. They survive a reboot.

:::caution[Files written by hand]
Linux reads the files in `/etc/sysctl.d/` in name order, then `/etc/sysctl.conf`, and the last value read wins. A value set in `/etc/sysctl.conf`, or in a file whose name sorts after `99-kiwipanel.conf`, replaces the one this page sets. Keep your own tuning out of those places, or set it here instead.
:::

`vm.swappiness` can also be set with the swap settings on **Settings › Server**. When you change it here, KiwiPanel removes it from the swap settings' file, so this page's value is the one that counts.

Kernel hardening (`kiwipanel harden kernel`) writes a different file and covers security, not speed: see [Kernel Hardening](/advanced/harden/).

## Other settings that change speed

- **OPcache**: keep it on, and give each PHP version enough memory. See [OPcache](/features/opcache/).
- **PHP workers**: how many PHP processes each website may start, on **Settings › Services**, the PHP version, **LSAPI Tuning**. See [PHP Version Management](/features/phpmanage/).
- **A website's PHP values**: `memory_limit` and `max_execution_time` on its **PHP** tab. See [PHP Settings](/website/phpsetting/).

## Who can do this

Administrators. A demo account can look but not change anything.

## Troubleshooting

| Problem | What to do |
|---|---|
| A value goes back after 30 seconds | You did not confirm the change. Apply it again and confirm. |
| A value is different after a reboot | Another file sets it later. Check `/etc/sysctl.conf` and `/etc/sysctl.d/` with `grep -r <name> /etc/sysctl.conf /etc/sysctl.d/`. |
| "out of safe range" | Choose a value inside the range shown under the field. |
| The server lost its connection after a change | Wait 30 seconds: the previous settings file comes back by itself. A value the old file did not set stays changed until a reboot. |
