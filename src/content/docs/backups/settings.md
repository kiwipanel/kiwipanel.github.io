---
title: "Backup Settings"
description: "Set the rules every website's backups follow, the default schedule for new websites, what goes to your off-server places and for how long, and what website owners may restore."
lastUpdated: 2026-12-12
---

**Backups › Settings** holds the rules for the whole server: what every website's automatic backups must keep, what website owners may change and delete, what is copied to your places and for how long, and how website database restores are limited. Where the copies go, and their backup decryption key, are on [Off-Server Copies and Places](/backups/offsite-places/).

Each website's own schedule is set on its Backups tab: see [Website backups](/website/backup/).

## Quick start

1. Open **Backups › Settings**.
2. Under **Backup policy**, review the recommended values and click **Save policy** (root administrator). Nothing applies until it is saved.
3. Optionally click **Apply to all websites…** to give every website below the policy its schedule.
4. Under **Off-server copies**, choose what is copied and how long a place keeps it, and click **Save**.
5. Under **Website database restores**, choose **Longest restore allowed** and whether owners may restore their own databases.

## Backup policy

The policy says what every website's automatic backups must keep. It binds website owners. An administrator's choice is never refused, only marked as below the policy.

Until the root administrator saves a policy, none applies: owners change their schedules freely, and the card shows the recommended values with **No policy is saved**. Once saved, the card counts the websites whose schedules are below it.

### New websites

**Give each new website automatic backups** gives every website made after it is turned on this schedule:

- **How often**: **Daily**, **Weekly** or **Monthly**.
- **Keep**: how many scheduled backups to keep, 1 to 365.
- **Backs up**: **Files and databases** or **Files only**.
- **A full backup every**: every backup, or every 7, 14 or 30 backups; the ones between are differential. See [Website backups](/website/backup/).

Each website gets its own start time between 01:00 and 05:00 server time, so they do not all start at once. Websites that exist already are not changed (use **Apply to all websites…**), and staging copies never get it. A website brought from another server keeps its own schedule, raised where it is below the policy.

The recommended values are: on, daily, keep 7, files and databases, a full backup every 7.

### What owners may change

With **Owners may change their schedule, within:** turned on, owners edit their schedule on the website's Backups tab, within these limits:

- **The schedule stays on**: owners cannot turn automatic backups off.
- **Databases always included**: owners cannot choose files only.
- **Keep at least**: the fewest scheduled backups an owner may keep.
- **A full at least every**: the longest run of differential backups allowed, or **No limit**. It counts backups, not days.

Turned off, owners see their schedule read-only.

### What owners may delete

- **Any backup but the newest scheduled one**
- **Only the backups they made by hand**
- **None: an administrator deletes**
- **Any backup**

Whatever is chosen, a full backup that a differential still needs cannot be deleted.

### Apply the policy to existing websites

**Apply to all websites…** is available once the policy is saved. It lists every website whose schedule is below the policy, with its schedule now and after. Each listed website gets the policy's schedule for new websites, keeping its own start time. Staging copies are left alone, and each change is written to the website's activity log.

Tick **Also lock each one, so its owner sees the schedule read-only** to lock them at the same time. A single website is locked or unlocked on its Backups tab: see [What owners may do](/website/backup/#what-owners-may-do).

If every website already matches, the window says so and changes nothing.

## Off-server copies

This card is shown once a place exists. It sets what goes to every place:

- **Website backups (archives)**.
- **Database backups**: manual, scheduled, imported, and those taken before a website delete; gzipped on the way.
- KiwiPanel's own daily copies are always copied while encryption is on.
- **Speed limit (MiB/s)**: 1 to 1000. A backup that would take more than about 20 hours at a place's speed is not started there; raising the limit is the fix.
- **First copy reaches back (days)**: how old a backup may be and still be copied to a new place, 1 to 365.
- **Old copies at the places**:
  - **KiwiPanel deletes them after the days on the right**, with **Keep copies (days)**, 1 to 3650.
  - **My storage provider deletes them (KiwiPanel deletes nothing)**: the place's key needs no delete permission, and nothing is deleted until you add a rule at the provider.

A place can keep its own number of days instead: **Keep copies here (days)** on its form.

This server keeps the backups each website's schedule keeps; a place keeps copies by age. Deleting a backup on this server never deletes its copy at a place, and a place's deletes never touch this server.

KiwiPanel always keeps the newest copy, and the newest copy proven readable, of every website, database and KiwiPanel itself. It deletes at most half of one of them a day, nothing while a copy fails its check, and a full backup stays at a place while a differential there still needs it.

The defaults are: archives and database backups copied, 20 MiB/s, the first copy reaching back 7 days, KiwiPanel deleting copies after 30 days.

## Website database restores

### Longest restore allowed

**6 hours** (the default), **12 hours**, **24 hours** or **48 hours**, then **Save**.

A website database's restore, and its Undo, is refused before anything changes when it is estimated to take longer than this. The website shows database errors while a restore runs, so a longer limit allows longer downtime.

A running restore is never cut for being slow. It is stopped only when it makes no progress for 30 minutes, or after 48 hours.

The line under the setting says how large a dump a website can import, which follows this setting and the server's measured restore speed. The estimate uses a default speed until the server has restored 1 GB or more three times.

### Website owners may restore their own databases

Turned on, owners may restore their own website's manual, scheduled and imported database backups, and undo their own restores, at most 5 times a day per database. Their restores run as the website's own database user, and appear in Recent Activities. **Back up now**, schedules and imports stay with administrators.

Owners restore on the website's [Database tab](/website/database/).

## Who can do this

- **The root administrator**: saves the backup policy and applies it to all websites.
- **Administrators**: see the policy, and change the off-server rules and the database restore settings.
- Demo accounts see the page and change nothing. Website owners do not see it; the policy shows on their Backups tab as the limits of their schedule.

## Troubleshooting

| You see | What to do |
|---|---|
| "Only the root administrator changes the policy." | Sign in as the root administrator. |
| The saved policy cannot be read | Owners cannot change their schedule or delete backups until it is saved again. The root administrator saves it again. |
| **Apply to all websites…** is greyed out | Save the policy first. |
| The policy is refused as below its floor | The schedule for new websites must keep at least what owners must keep. Raise it, or lower the floor. |
| "No place is set up yet" | Add a place on **Backups › Off-server copies** first. |
| "Saved, but the agent did not take it" | Read the reason after it; check that the agent is running and save again. |
| A database restore is refused as too long | Choose a longer **Longest restore allowed**. |
| An owner cannot restore a database | Turn on **Website owners may restore their own databases**. Owners never restore safety copies or another website's backups, and at most 5 times a day per database. |

## Related

- [Backups and Restore](/features/backup-restore/)
- [Website backups](/website/backup/)
- [Off-Server Copies and Places](/backups/offsite-places/)
- [The Restore page](/backups/restore/)
