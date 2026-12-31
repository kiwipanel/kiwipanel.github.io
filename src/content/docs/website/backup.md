---
title: "The Backups tab"
description: "Back up one website, schedule its backups, restore it and undo a restore, from the website's Backups tab."
lastUpdated: 2026-12-12
---

Every website has a **Backups** tab. From it you back up the website now, set its automatic backups, restore a backup, undo a restore, download and delete backups. The website's owner and administrators can use it.

This page covers one website. For the whole picture (database backups, off-server copies, the Restore page, KiwiPanel's own backups), see [Backups and restore](/features/backup-restore/).

## What the tab shows

- Four cards: **Last Backup**, **Total Backups**, **Storage Used** and **Auto Backup**.
- **Automatic Backups**: the schedule, with its last and next run.
- **Backup History**: the newest 50 backups, restores and undos, each with its type, size, date and status. A row's menu holds **Download**, **Restore** and **Delete**.

Times in the history are shown in your browser's time zone. The schedule's time is the server's.

## What a backup holds

| Type | What it holds |
|---|---|
| **Full Backup** (recommended) | The website's files and each of its databases |
| **Files Only** | The website's files |

In a full backup the databases are dumped first, one after another, and the files right after. Files and databases are not one snapshot of a single instant.

Every backup also holds a record of the website's settings (domains, PHP settings, rewrite rules and similar). It holds no plain-text password, no certificate and no key.

### What is always left out

Every backup, and so every restore and every move, leaves out:

- the website folder's own `logs/`, `tmp/`, `.cache/` and `.ssh/` folders;
- files named `*.log`, `*.tmp` or `*.swp` anywhere in the website;
- `.DS_Store` and `Thumbs.db`;
- the caches `wp-content/cache/`, `wp-content/upgrade/` and `wp-content/backup-db/`;
- Laravel's `storage/framework/cache/`, `storage/framework/views/` and `storage/framework/sessions/`;
- WordPress's maintenance flag `public_html/.maintenance`;
- anything mounted inside the website, such as a network share. Back that share up where it lives;
- FIFOs and sockets. A backup that met one lists it under **Details** in its row.

A `logs/` or `tmp/` folder deeper in the website, for example inside a plugin, is kept. So are `.git` folders.

A website with more than 3,000,000 files and folders cannot be backed up. The tab then shows a warning. Remove files the website does not need, such as old caches, sessions and thumbnails.

### A backup of a running website

A backup reads the website while it keeps running. A file that changed while it was read is named under the backup as a note. The backup is still complete. When a consistent copy matters, back up at a quiet hour.

## Back up now

1. Click **Create Backup**.
2. Choose **Full Backup** or **Files Only**.
3. Click **Create Backup** in the dialog.

The backup runs in the background, and its row shows **In Progress** until it ends. You can keep using the panel. The dialog also lists what every backup leaves out.

A backup made with **Create Backup** is never a differential (see below). It is kept until someone deletes it: the schedule's number to keep never counts it.

## Automatic backups

Click **Configure** on the **Automatic Backups** card.

| Field | Choices |
|---|---|
| **Enable Automatic Backups** | On or off |
| **Frequency** | Daily, Weekly or Monthly |
| **Backup Time** | In the server's time zone. Choose quiet hours. |
| **Scheduled backups to keep** | 1 to 365 |
| **A full backup every** | Every backup (no differentials), 7, 14 or 30 backups |
| **Backup Type** | Full Backup (files and databases), or Files Only |

Click **Save Configuration**.

After each scheduled backup that completed, older **scheduled** backups beyond the number to keep are deleted. A failed backup deletes nothing. Backups made by hand are never counted or deleted by the schedule.

Scheduled backups run at low disk and CPU priority. The server runs at most two backups at a time. A backup that has to wait says so in its row, and waits up to 6 hours.

### Differential backups

With **A full backup every** set to 7, 14 or 30, each scheduled backup between two full ones is a **differential**: it holds only the files changed since the last full backup. With **Full Backup** as the type, it also holds each database in full. A differential of a large website with few changes is small and quick.

![Eight days of backups in three sets. Full X on day 1, then differentials 1 and 2, both pointing to X. Full Y on day 4, then differentials 3 and 4, both pointing to Y. Full Z on day 7, then differential 5, pointing to Z. Below: restoring day 6 reads Full Y and 4 only; backup 5 cannot be used with Full X; deleting 3 loses only day 5, and Full Y is kept while 3 or 4 needs it.](/static/differential_backups.svg)

Each differential holds every change since **its own** full backup, not since the previous differential. So a restore always reads exactly two files: the differential and its full backup. The differentials in between are not needed, and a differential never works with any other full backup.

![Choosing A full backup every. Which number to choose: daily backups of a website that changes every day, 7; daily backups of a website that changes little, 14 or 30; weekly backups of a large website, 7; weekly backups of a small website, or monthly backups, every backup; any website under about 100 MB, every backup. What 14 daily backups take for a website of 284 MB with differentials of about 1.1 MB: every backup full, 4.0 GB; a full backup every 7, about 0.58 GB. Good habits: choose how many to keep by how far back you need to go; copy off the server to two places and bring one copy back once; a downloaded differential is the changes only, so download its full backup too.](/static/differential_backups_choose.svg)

- A differential is restored together with its full backup. Its row says which full backup it needs.
- A full backup cannot be deleted while a differential still needs it. Its row says how many differentials need it. Delete those first.
- Because of that, a website can keep more backups than the number to keep, until the full backup's last differential is deleted.
- KiwiPanel makes a full backup sooner when it must: after a restore or an undo, when folders were renamed, when the last differential was more than half the size of its full backup, when the backup type or the excluded files changed, when the server's clock is earlier than the last full backup, or when the website moved to another disk. The row says why under **Details**.

**Download** on a differential is **Download the changes only**: it is not a copy of the whole website. Download its full backup too.

## Restore a backup

1. Open the menu of a completed backup and click **Restore**.
2. Read the dialog and click **Restore**.

A restore:

1. checks the archive's checksum and every name in it;
2. checks there is room for everything it will write (see [Free space](#free-space));
3. unpacks the archive in a staging folder, never straight into the website;
4. sets a copy of the website's current files aside, for **Undo**;
5. replaces the website's files with the backup's. Files added since the backup are removed. What a backup leaves out, such as `logs/` and mounted shares, stays as it is;
6. brings each database dump in the archive to the website's **Database** tab as a backup.

:::caution[A restore of this tab never changes a database]
Step 6 only makes the databases available. Open the **Database** tab and restore each database from that backup. Administrators can restore the files and the databases together from the [Restore page](#the-restore-page).
:::

How a restore ends:

- **Completed**: the files are back.
- **Partial**: the files are back, but some database dumps could not be brought to the Database tab. The row says why.
- **Failed** with "the website was put back as it was before the restore: nothing was changed": the copy into the website stopped part-way, and KiwiPanel put the website back from the copy it set aside.
- An error that starts with **Website changed:**: putting the website back failed too. The website is part old, part new. Fix the cause, then use **Put the files back** (see below).

Only one backup or restore of a website runs at a time. A second one is refused with "a backup or restore of this website is already running".

After a restore, update the website's software again if the backup is old: an old backup brings old plugins and themes back.

## Undo a restore

After a restore, a line above the schedule says "The files were restored from … on …", with **Undo this restore**. Undo puts the website's files back as they were just before that restore.

- Undo first sets the current files aside, so it can itself be undone: the button then reads **Undo the undo**.
- What a backup leaves out, and mounted shares, stay as they are.
- Undo never changes a database. Each database restore has its own **Undo** on the **Database** tab.
- Only the last restore or undo can be undone. The next one replaces the copy.
- The copy takes as much space as the website's files. Undo checks free space before it starts.

If a restore or an undo failed part-way and could not put the website back, the line offers **Put the files back** instead.

## Download

**Download** in a backup's menu saves the archive to your computer. A download that was cut off can resume. Demo accounts cannot download.

Archives are `.tar.zst` files named with the website's number, the time in UTC and the type, for example `backup_8_20261023_020000_full.tar.zst`. Older `.tar.gz` archives can still be restored.

## Delete

**Delete** in a backup's menu removes the archive from the server. It cannot be undone.

- A full backup that a differential needs cannot be deleted until its differentials are.
- Deleting a differential deletes only that differential.
- A website's owner may delete only what the server's backup policy allows (below). When a backup cannot be deleted, its menu says why instead of offering **Delete**.

## What owners may do

The root administrator can save a server backup policy on **Backups › Settings**. Until it is saved, nothing binds owners: an owner may change the schedule, turn it off and delete any backup.

Once it is saved, the policy can:

- let owners change their schedule only above a minimum (for example: the schedule stays on, keeps at least 3, databases included, a full backup at least every 14 backups). The tab and the **Configure** dialog show the minimum, and a save below it is refused with the reason;
- keep the schedule read-only for owners ("Backup schedules are set by your administrator on this server");
- limit what owners may delete: any backup but the newest scheduled one, only the backups they made with **Create Backup**, none, or any;
- give each new website a schedule of its own.

The policy binds owners only. An administrator can set any schedule. A website below the policy is marked on its tab: "Below the server's backup policy: …".

**Lock for the owner**: on the **Automatic Backups** card, an administrator can lock one website's schedule. The owner then sees it read-only, with "Your administrator has locked this schedule", whatever the policy says.

A staging copy is outside the policy, but the lock still applies to it. If the saved policy cannot be read, owners can change no schedule and delete no backup until an administrator fixes it.

Owners can always back up now, restore their website's files, undo a restore and download.

Every schedule change and every deleted backup is written to the website's activity log.

### Disk limits

When an administrator enforces disk limits, an owner's backups have an allowance of twice the plan's disk. A manual backup past it is refused for an owner, and allowed for an administrator with a warning. After a scheduled backup, older scheduled backups are deleted until the owner is back within the allowance, keeping at least the newest two.

## Where backups are stored

Every archive is on the same server as the website, in `/var/lib/kiwipanel/backups/websites/<website number>/`. The folder is owned by root, outside the website's own folder. The copy a restore keeps for **Undo** is in the same folder.

Backups on the server do not survive losing the server. To keep copies somewhere else, set up [off-server copies](/features/backup-restore/).

## Free space

Before a backup or a restore changes anything, KiwiPanel checks that what it will write fits, and keeps a reserve free: 1 GB or 5 % of the filesystem, whichever is larger.

- A **backup** that does not fit fails at once with the space it needs and the space there is. While the archive is written, KiwiPanel keeps watching the free space and stops the backup at the reserve, keeping nothing.
- A **restore** or an **undo** counts every disk it writes to (the staging folder, the copy for Undo, the website, the database backups). If anything does not fit, it fails with the figures and "nothing was changed".

## The Restore page

Full administrators see a **Restore page** button at the top of the tab. It opens **Backups › Restore** for this website. There you can restore the files and the databases in one go, or restore from a copy kept at an off-server place. The restore dialog of this tab links to it too.

See [Backups and restore](/features/backup-restore/) for the Restore page, database backups and off-server copies.
