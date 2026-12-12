---
title: "Disk limits"
description: "How KiwiPanel measures each client's disk use, and the two switches that stop a client at their plan's disk: Enforce disk limits and Hard limits."
lastUpdated: 2026-12-12
---

A plan's **Disk (MB)** limits a client's website files and databases together, and lets their backups use twice that. **Users › Disk limits** shows every client's use and holds the two switches that decide what is stopped.

This page is about each client's share. To watch the server's own disks, see [Storage monitoring](/features/monitorstorage/).

## Quick start

1. Set **Disk (MB)** on each plan (see [Plans](/users/plans/)). A new plan starts unlimited.
2. Open **Users › Disk limits** and look at **Clients' disk use**. The page also names the clients the switch would stop today.
3. Press **Turn on** under **Enforce disk limits**.
4. Optional: press **Turn on** under **Hard limits**, so a website's own PHP, cron and terminal stop at the plan too.

## Three levels

1. **Measured and shown**, always. Every page that shows a plan's use shows **Storage** and **Backups**.
2. **Enforce disk limits** (off until you turn it on): KiwiPanel refuses its own writes that would put a client past the plan.
3. **Hard limits** (off until you turn it on, needs the first): the kernel stops the client's files at the plan.

Nothing is ever deleted to bring a client under a limit, with one exception: old scheduled backups (see [Backups](#backups)).

## What is measured

- **Files**: everything in the client's home folder, `/home/<username>`, so every website of the client. Files on another filesystem mounted inside it are not counted.
- **Databases**: the size of each of the client's databases, as MariaDB reports it.
- **Storage** is files plus databases, against the plan's **Disk**.
- **Backups**: the client's website backups on the server, and their database backups made by hand, on a schedule or by an import. Against twice the plan's **Disk**. Safety copies (taken before a restore) and the copies taken before a delete are shown but not counted.

Backups of a website that no longer exists, and database backups whose record cannot be read, count for nobody. **Backups › This server** lists them under **Unattributed backup storage**.

The agent measures in the background, never while a page waits: a home folder is measured again within about 10 minutes, database sizes within 5. After a write the figure is measured again so the client's room is freed as soon as the new size is known.

### "Not measured"

A client whose files have not been measured yet shows **not measured yet** instead of a size, never 0. A home folder with too many files to count in time shows **not measured, too many files to count (tried again hourly)**.

While a client is not measured, KiwiPanel cannot check their writes, so it lets them through.

## Where use is shown

- **Users › Disk limits**: every client, the fullest first, with files, databases, disk and backups and a bar for each.
- **Users › Users List** and **User Details** (**Plan use**).
- A plan's page, under **Users on this plan**.
- The client's own dashboard, **My plan**.

A bar turns orange at 80 % and red at the limit.

## Enforce disk limits

When on, KiwiPanel refuses a client's own writes past their plan's disk or backup allowance, before the write starts:

- uploads and file manager writes (save, copy, compress, extract, download from a URL);
- website and database restores, and undoing a restore;
- imports, the app installer, WordPress staging copies;
- backups made with **Create Backup**.

The refusal names the plan and the numbers, and nothing is changed:

```text
The plan Basic allows 10 GB of files and databases; 9.8 GB are in use and this needs 500 MB more. Nothing was changed.
```

An **administrator** doing the same write for a client is warned, never refused: the warning starts "This puts *client* over their plan." and gives the same figures.

What enforcement does not stop: a website itself (its PHP, its cron jobs, its terminal) can still write files, and its own database writes are never stopped. For that, turn on **Hard limits**.

Turning it on is a panel setting: nothing changes on the server, and no reboot.

### Backups

With enforcement on, a backup made by hand that would pass the backup allowance is refused for the client. After each scheduled backup, the client's oldest scheduled backups are deleted until they are back within the allowance, keeping at least the newest two. Backups of any other kind are never deleted for this. See [The Backups tab](/website/backup/).

### After a panel restart

If the panel restarted while work for a client was running (an upload, a restore), that client's writes are refused for a few minutes with "KiwiPanel restarted while work for this account was running; try again in a few minutes. Nothing was changed." This clears by itself once the client is measured again.

## Hard limits

A hard limit is a kernel limit (a Linux group quota) on each client's files, set to the plan's disk less the client's databases. Every website of a client runs as its own Linux user in the client's group, so the kernel adds up all of the client's files.

At the limit, a website's writes fail with "Disk quota exceeded". Its pages still answer. KiwiPanel's own writes are still refused first, with the plan's numbers.

**Enforce disk limits** must be on first: until then **Turn on** is greyed out.

### What it needs

Group quotas on the filesystem that holds the home folders, which means:

- **ext4** or **XFS**;
- a server that is not a container (in LXC or OpenVZ the quotas belong to the host);
- the quota tools: `apt-get install quota xfsprogs` (Debian, Ubuntu) or `dnf install quota xfsprogs` (AlmaLinux, Rocky).

When something is missing, the card says "Not supported here:" and why, for example "the quota tools are not installed" or "this server is a container, whose quotas belong to its host", with what to do.

### Turning it on the first time

The server's group quotas are turned on once:

- **ext4**: KiwiPanel adds the quota options to the filesystem's line in `/etc/fstab` (a copy of the old file is kept as `/etc/fstab.kiwipanel-bak`), remounts it, counts every file once, and turns group quotas on. Counting takes seconds on a small disk and minutes on a large one; the card shows "Turning group quotas on: …" while it runs. No reboot. If the remount is refused, `/etc/fstab` is put back as it was.
- **XFS**: quotas can only be turned on at boot. The card shows the command to run, `grubby --update-kernel=ALL --args="rootflags=uquota,gquota"`. Run it, then reboot when you choose. KiwiPanel never reboots the server. Until then the card says **waiting for the server**.

After that, **Turn off** and **Turn on** take effect at once. Turning off removes every client's limit.

Once on, the table gains a **Kernel limit** column. KiwiPanel sets each limit again every few minutes, and at once when a plan or a client's plan changes.

### When the databases fill the plan

A client's file limit is never 0 and never below what their files already use. When their databases alone fill the plan, the files are held at their current use plus a margin (64 MB or 1 % of the plan, whichever is larger), and the card says so.

### Websites that block it

Hard limits refuse to turn on while a website's Linux user is not in its client's group only (a website made by an older KiwiPanel, or changed by hand). The card names those websites: their files would not be counted. Delete and create them again first.

The [Health Scan](/features/health/) check `kiwipanel:storage_hard_limits` fails when hard limits are on but the kernel's quotas are off, a client's limit is not the one KiwiPanel set, or a website's user is outside its client's group.

## Near and over the limit

Every 5 minutes KiwiPanel checks every client. When a client reaches 80 % of their disk or backup allowance, an event "*client* is near their plan's storage limit" (or "backup limit") is written to **Recent Activities**, with the figures; at 100 %, "*client* has reached their plan's storage limit". Only administrators see these events. Each is written once, and again only after the client has gone back under that level. They are written whether or not limits are enforced.

Comes with the release after v0.9.51: a client at their limit can also be sent as an alert. It is off by default; turn on "A client over its plan's disk limit" on [Notifications](/settings/notifications/).

## Who can do this

Any administrator can open **Users › Disk limits** and turn both switches on or off. Clients see their own use on their dashboard. Demo accounts can view only.

## Troubleshooting

| Problem | What to do |
|---|---|
| A client shows **not measured yet** | The home folder has not been measured since the panel or agent started. Wait a few minutes and reload. |
| **not measured, too many files to count** | The home folder holds too many files to count in time. KiwiPanel tries again every hour; meanwhile the client's writes are not checked. |
| A client is over the limit but their website keeps writing | Enforcement stops KiwiPanel's own writes only. Turn on **Hard limits** to stop the website's files too. Database writes are never stopped. |
| A client's storage figure is far above what their files hold | Storage counts databases too. **User Details** shows files and databases apart. |
| **Turn on** under Hard limits is greyed out | Turn on **Enforce disk limits** first. |
| "Hard limits are not supported here" | See [What it needs](#what-it-needs). On a container VPS hard limits cannot be used. |
| "waiting for the server" (XFS) | Run the `grubby` command the card shows, then reboot the server. |
| "Hard limits were not turned on: these websites' users are not in their client's group only" | Delete and create those websites again. |
| A website shows "Disk quota exceeded" | Its client reached the hard limit. Free space, or raise the plan's **Disk**. |
| A client's writes are refused for a few minutes after a panel restart | Work for the client was running when the panel stopped. It clears by itself once the client is measured again. |
