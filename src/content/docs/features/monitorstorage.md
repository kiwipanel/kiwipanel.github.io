---
title: "Storage Monitoring"
description: "See how full each disk of the server is and which home folders take the most space, on System › Storage."
lastUpdated: 2026-12-12
---

**System › Storage** shows how full each disk of the server is, and how much space each folder under `/home` takes, without opening a terminal.

![The Storage page](/static/feature_monitor_storage.png)

## Quick start

1. Open **System › Storage**.
2. Look at the **Usage** column of **Mount Points**. A red bar with **WARNING** means that disk is more than 85 % full.
3. Look at **Per-User Disk Usage** to see which home folder takes the most space.
4. Turn on **Auto-refresh** while you clean up, to watch the figures fall.

## Why it matters

When a disk fills up, websites fail to write their files and logs, MariaDB cannot write, backups fail, and KiwiPanel cannot write its own database. It usually happens without warning, so look before it does.

## The disks

The four cards at the top count the **Mount Points**, the **Users** folders measured, the **Warnings (>85%)**, and show when the page was **Last Updated**.

The **Mount Points** table lists each local filesystem, fullest first: device, mount point, type (ext4, xfs…), size, used, available and a usage bar. System filesystems such as `tmpfs` are left out, and so are network shares.

| Usage | Bar |
|---|---|
| up to 70 % | green |
| 71 to 85 % | yellow |
| over 85 % | red, with a **WARNING** badge |

The page shows space only, not inodes. A filesystem also has a fixed number of inodes (one per file or folder), and once they are used up no new file can be made, even with space left. Check them with `df -i`.

## The home folders

**Per-User Disk Usage** lists each folder directly under `/home`, largest first, with its size and a bar relative to the largest. A client's home folder holds all of that client's websites.

- The sizes are measured in the background, never while the page waits. A measurement older than 5 minutes is started again, and the previous sizes are shown meanwhile. The card's corner says when the sizes were **Measured**.
- On the first visit after the agent starts, the page says **Measuring user folders** and checks again by itself every few seconds. On a large server this can take a few minutes.
- A file system mounted inside a home folder (a network share, for example) is not counted.
- The size is the files' own size in bytes. It can differ a little from what the disk counts, which rounds each file up to a whole block.

To limit how much each client may use, and to see each client's files and databases together, see [Disk limits](/users/disk-limits/).

## Refreshing

**Refresh** reads the figures again. **Auto-refresh** reads them every 30 seconds while the page is open.

## Alerts

Comes with the release after v0.9.51.

[Notifications](/settings/notifications/) can tell you by email, Telegram or a webhook when a disk is filling up, without opening the panel. KiwiPanel looks every 5 minutes at the filesystems that hold `/`, `/home`, `/var/lib/kiwipanel`, `/opt/kiwipanel`, `/var/lib/mysql` and `/usr/local/lsws`:

- **Disk almost full**: a warning when the available space falls below 10 % of the filesystem or 20 GiB, whichever is smaller; critical below 5 % or 5 GiB. The alert ends when the space is back above 15 % or 25 GiB.
- **Inodes almost used up**: a warning below 10 % of the inodes free, critical below 5 %; it ends above 15 %.
- **A client over its plan's disk limit**: off unless you turn it on.

So a large disk can show red on this page (over 85 % used) well before an alert is sent.

## Who can do this

Administrators open **System › Storage**. A demo account can look. Website owners do not see this page.

## Troubleshooting

| Problem | What to do |
|---|---|
| **Measuring user folders** for a long time | The first measurement of a large `/home` can take minutes. The page checks again by itself. |
| **User folder sizes could not be measured** | The measurement failed or took more than 10 minutes. The message says why. Press **Refresh** later. |
| **The server did not answer in time** | Press **Refresh**. If it keeps happening, check that the agent runs: `systemctl status kiwipanel-agent`. |
| A disk is full but the home folders are small | Look outside `/home`: backups in `/var/lib/kiwipanel/backups` (see **Backups › This server**), MariaDB's data in `/var/lib/mysql`, logs in `/var/log`. Also check inodes with `df -i`. |
| Space does not come back after deleting files | A running program still holds a deleted file open. Restart that service, or find it with `lsof +L1`. |
| A network share is missing from **Mount Points** | Only local filesystems are listed. |
| The size here differs from **Users › Disk limits** | Disk limits adds the client's databases and is measured on its own schedule. |
