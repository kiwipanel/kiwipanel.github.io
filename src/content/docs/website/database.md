---
title: "The Database tab"
description: "Create a website's databases, read their logins, import a dump, back them up on a schedule, restore and undo, from the website's Database tab."
lastUpdated: 2026-12-22
---

Every website has a **Database** tab. It lists the website's MariaDB databases, each with its own login, and is where they are created, deleted, backed up, imported and restored.

Databases that belong to no website are on the **MariaDB** menu instead: see [MariaDB](/features/mariadb/). For how database backups fit with website backups and off-server copies, see [Backups and restore](/features/backup-restore/#database-backups).

## Quick start

- **Add a database:** **New database**, leave **Suffix** empty for the website's first one, then **Create database**.
- **See its login:** **Reveal** in the database's row, or **Show** in **Database Credentials**.
- **Back it up now** (administrators): **Back up now** in the database's menu.
- **Restore it:** **Restore…** in the database's menu, choose a backup, type the confirmation, **Restore**.

## The list

Each row shows the database, its login (**User**), its status, its size and when it was made. **with website** marks a database made with the website.

- The size appears once KiwiPanel has measured it (**Measuring…** until then). It is never estimated.
- The card's header shows how many databases the owner's plan allows, for example "2 of 3 databases on your plan".
- While a database is being restored, **Reveal** and **Delete** are unavailable until the restore ends.

## Open it in the database browser

When the root administrator has installed the [database browser](/website/database-browser/) (Adminer), each database's row has **Open**: it signs you in to that one database in a new tab, for 60 minutes at most, with its last backup shown first. Comes with the release after v0.9.53.

## Create a database

Press **New database**.

- **Suffix**: up to 16 lowercase letters or digits. Leave it empty for the website's first database. The first is named after the website; others get the name with `_<suffix>`. The name and the login are made by the server, and long names are shortened.
- **Password (optional)**: leave it empty for a strong generated one. Type one (8 to 128 characters) when the website's configuration already holds it, for example `DB_PASSWORD` in a restored `wp-config.php`, or for a site moved from another host.

Press **Create database**. Each database counts toward the owner's database limit in their plan; a full plan is refused.

:::note[The password is chosen once]
A database's password can be typed only when it is created. There is no "change password" on this tab. To use another password, create a new database with it.
:::

## Credentials

**Database Credentials** shows the database, the user, the password (hidden until **Show**), the host and a connection URI. **Copy All** copies them. The password is never shown again without **Reveal** or **Show**.

## Delete a database

**Delete** in the database's menu. Type the database's name to confirm. The database, its login and all its data are removed from the server. It cannot be undone, so back it up first.

When a whole website is removed for good (after [Recently deleted](/website/recently-deleted/)), its databases are dropped with it. The delete dialog's **Back up the databases** keeps a dump of each first.

## Import a database made elsewhere

The **Import a database** card brings in a dump from another server. Administrators have two ways; everyone has the third.

**Upload a dump** (administrators):

1. Choose the **Database to import into**.
2. Choose a `.sql` or `.sql.gz` file and press **Upload and adopt**.
3. When the upload ends, the dump is checked (one database only, no account or server statements; a refusal names the line) and stored as an **Imported** backup of that database.
4. Restore it with **Restore…** (below).

The card shows the largest file allowed and the server's free space. The limit follows the **Longest restore allowed** on [Backups › Settings](/backups/settings/), at most 1 TiB. An upload is refused at once when the server does not have room for about twice the file plus 2 GB. An interrupted upload continues where it stopped when you pick the same file again. When the check fails for a reason that can pass later, **Try adopting again** checks it again.

**From the server's import directory** (administrators): copy the dump as root, by SFTP, to `/var/lib/kiwipanel/backups/mariadb/import/`, press **Show waiting files**, then adopt it for the database chosen above. It is checked the same way, stored as an Imported backup and removed from the folder.

**In the website's terminal** (everyone): upload the dump with the website's file manager, then in the website's [terminal](/website/terminal/) run:

```bash
gunzip -c site.sql.gz | mariadb -u <db user> -p <database>
```

and type the password from **Reveal** at the prompt. This runs as the website's own user and login, so it can change only this database. It adds to the tables already there. A dump that names another database (`CREATE DATABASE` or `USE`) is refused by the login: export one database with `mariadb-dump <database> > site.sql`.

An imported dump is always loaded as the website's own database login, never as root.

## Backups

Administrators see, under each database, its schedule and its last backups.

- **Back up now** makes a **Manual** backup. Manual backups are kept until someone deletes them. A backup is refused before it starts when the disk has too little room.
- **Turn on daily backups** (or weekly) switches the schedule on. **Edit schedule** sets:
  - **Schedule**: Off, Daily or Weekly (with its **Day**);
  - **Time**: in the server's time zone, shown beside the schedule;
  - **Keep (scheduled backups)**: 1 to 90. A new schedule keeps 7 and runs at a time between 02:00 and 04:00, spread so the server's databases do not all start at once.

After each scheduled backup, older **scheduled** backups beyond the number to keep are deleted. Manual, imported and safety backups are never counted.

The line under the database warns when no scheduled backup has succeeded recently or the last one failed. Owners see the backup status only.

Database backups are stored on this server, in `/var/lib/kiwipanel/backups/mariadb/`. To keep copies elsewhere, set up [off-server places](/backups/offsite-places/).

## Restore

**Restore…** in the database's menu.

1. Choose a backup. The list holds the database's manual, scheduled and imported backups and the dumps kept when a website was deleted. Backups that cannot be restored here are listed separately, with the reason.
2. Type the confirmation and press **Restore**.

A restore:

1. checks the estimated time against the **Longest restore allowed** on [Backups › Settings](/backups/settings/) and refuses a restore that would take longer, before anything changes;
2. takes a **safety copy** of the database as it is now;
3. ends the database's open sessions;
4. removes every table, view, routine, trigger and event;
5. loads the backup and checks the result.

The database itself, its login, its grants and its quota stay as they are. A running restore is never cut for being slow. It is stopped only when it makes no progress for 30 minutes, or after 48 hours.

If a restore fails, the row says at which step, and "The database may be partial". Use **Undo this restore** to go back.

Administrators can also delete a manual, scheduled or imported backup in the Restore dialog. Safety copies and dumps kept when a website was deleted are deleted only on **MariaDB › Backups**.

A website's files are restored from its [Backups tab](/website/backup/). A restore there brings each database dump in the archive to this tab as a backup, without changing the database. Administrators can restore files and databases together from **Backups › Restore**: see [The Restore page](/backups/restore/). The **Restore page** button at the top of this tab opens it.

## Undo a restore

After a restore, the row shows **Undo this restore** (with the time it goes back to). Undo puts the database back as it was just before the last restore that changed it, from that restore's safety copy. Undo takes its own safety copy first, and the same time limit applies.

KiwiPanel keeps the newest 3 safety copies per database, and any younger than 7 days.

## What owners may restore

By default only administrators restore databases. The root administrator can turn on **Website owners may restore their own databases** on [Backups › Settings](/backups/settings/). Then an owner:

- may restore from their own website's manual, scheduled and imported backups only, never a safety copy;
- may undo only a restore they started;
- may restore or undo at most 5 times per database in 24 hours;
- has every restore run as the website's own database login. A backup that holds routines or views owned by another account is refused, and nothing is changed.

Owners cannot back up, import, or edit the schedule: they ask an administrator.

## Who can do this

- **Administrators**: everything on this tab.
- **Website owners**: create and delete their databases, read the credentials, import from the terminal, and restore when the switch above is on.
- **Demo accounts**: see the tab; every change is refused.

## Troubleshooting

| What you see | What to do |
|---|---|
| "Database information is unavailable" | The panel could not read the database records. Reload the page; if it stays, check the panel's log. |
| A database is refused because the plan is full | Delete a database the website does not need, or ask an administrator for a larger plan. |
| The size stays **Measuring…** | Sizes are measured in the background. Come back in a few minutes. |
| "restoring a database yourself is not enabled on this server; ask your administrator" | The owner switch is off on Backups › Settings. |
| "you have restored this database 5 times in the last 24 hours …" | Wait, or ask an administrator. |
| A restore is refused as too long | Raise **Longest restore allowed** on Backups › Settings, or restore a smaller backup. |
| An upload is refused for its size or for room | Free disk space, or raise **Longest restore allowed**. |
| The imported dump is refused and names a line | The dump holds an account, server or second-database statement. Export one database with `mariadb-dump <database>`. |
| "Restore failed …: The database may be partial" | Use **Undo this restore** to go back to the state before it. |
