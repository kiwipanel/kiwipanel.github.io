---
title: "Kernel Hardening"
description: "Check and set five kernel security parameters with kiwipanel harden kernel, and undo them."
lastUpdated: 2026-12-12
---

`kiwipanel harden kernel` checks five kernel security parameters against KiwiPanel's baseline, sets them for good when you ask, and removes them again.

## Quick start

As root on the server:

```bash
kiwipanel harden kernel check      # compare, change nothing
kiwipanel harden kernel apply      # write the baseline and load it
kiwipanel harden kernel rollback   # remove KiwiPanel's file
```

Read [What apply changes](#what-apply-changes) before you apply: it turns IP forwarding off.

## The baseline

| Parameter | Value | What it does |
|---|---|---|
| `net.ipv4.tcp_syncookies` | `1` | Keeps the server answering during a SYN flood. |
| `net.ipv4.ip_forward` | `0` | The server does not route traffic between networks. |
| `net.ipv4.conf.all.rp_filter` | `1` | Drops packets whose source address could not have arrived on that interface (strict reverse-path filter). |
| `net.ipv4.conf.default.rp_filter` | `1` | The same for interfaces added later. |
| `kernel.randomize_va_space` | `2` | Full address space layout randomisation. |

## Check

```bash
kiwipanel harden kernel check
```

It prints one line per parameter: `[OK]` when the running value matches, `[WARN] … (expected …)` when it does not, `[SKIP]` when the kernel has no such parameter. Then it lists `rp_filter` for each network interface except `lo`, for information.

It changes nothing. It exits with an error, "kernel hardening check completed with warnings", when any parameter differs, so a script can test it; the interface lines do not count.

## What apply changes

```bash
kiwipanel harden kernel apply
```

It writes the five values to `/etc/sysctl.d/99-kiwipanel-kernel-hardening.conf`, loads every sysctl file with `sysctl --system`, and runs the check again. The values survive a reboot. When they already matched, nothing visible changes; the file only keeps them so.

:::caution[IP forwarding is turned off]
`net.ipv4.ip_forward = 0` stops the server from routing packets. Docker containers lose their network, and a VPN server (WireGuard, OpenVPN) or anything else that routes traffic stops working. Do not apply the baseline on such a server, or set `ip_forward` back to `1` in a file that sorts after KiwiPanel's.
:::

Strict `rp_filter` can also drop traffic on a server with several network interfaces and asymmetric routing. On a usual VPS with one interface it changes nothing you notice.

Your own `/etc/sysctl.conf` is never touched. A value in `/etc/sysctl.conf`, or in a file of `/etc/sysctl.d/` that sorts after KiwiPanel's, wins over the baseline.

## Rollback

```bash
kiwipanel harden kernel rollback
```

It deletes `/etc/sysctl.d/99-kiwipanel-kernel-hardening.conf` and runs `sysctl --system` again. When there is no such file, it says so and does nothing.

Rollback restores no earlier copy and does not set the old values back. A parameter that no other sysctl file sets **keeps the baseline value in the running kernel until the server restarts**. To get the old values at once, set them by hand, for example:

```bash
sysctl -w net.ipv4.ip_forward=1
```

or restart the server.

## Settings › Performance is a different file

**Settings › Performance** in the panel changes other kernel parameters (memory, network queues, file limits) and writes them to `/etc/sysctl.d/99-kiwipanel.conf`. The two never set the same parameter, and neither command touches the other's file. See [Performance](/settings/performance/).

## Who can do this

Root on the server. The panel has no page for kernel hardening. All the commands are in [the kiwipanel command](/reference/cli/#server-hardening-and-disguise); `kiwipanel harden kernel --help` lists them too.

## Troubleshooting

| Problem | What to do |
|---|---|
| `check` ends with "completed with warnings" | One parameter differs from the baseline: the `[WARN]` line names it. Apply the baseline, or leave it if you need that value. |
| A `[WARN]` stays after `apply` | Another sysctl file that sorts later sets that parameter. Find it with `grep -r <parameter> /etc/sysctl.conf /etc/sysctl.d/`. |
| Docker or a VPN lost its network after `apply` | `ip_forward` is `0`. Run `kiwipanel harden kernel rollback`, then `sysctl -w net.ipv4.ip_forward=1`. |
| "failed to apply sysctl settings" | `sysctl --system` refused a file. Its output, printed after the message, names the line. |
