---
title: "MariaDB"
description: "The MariaDB menu: the server's databases, accounts and server-level backups, and what belongs to websites instead."
lastUpdated: 2026-12-12
---

The **MariaDB** menu manages the server's MariaDB: databases and accounts that belong to no website, and backups of any database.

A website's database is not managed here. It is made with the website (or on its **Database** tab), and changed, backed up and restored on that tab. These pages list website databases and accounts with a link to their website, and refuse to change them. See [Backups and Restore](/features/backup-restore/#database-backups) for a website's database backups.

## Quick start

- To see the server's state: **MariaDB › Dashboard**.
- To make a database for something that is not a website (a tool, an app you run yourself): **MariaDB › Databases › Create Database**, then **MariaDB › Users › Create User**, then give it access with **Manage Grants**.
- To back up every database at once: **Quick Backup** on the dashboard, or **MariaDB › Backups › Create Backup**.

## Dashboard

Counts of databases, accounts and backups, whether MariaDB answers, the largest databases and the most recent backups.

**Quick Backup** dumps every database into one backup, leaving out the system databases (`information_schema`, `performance_schema`, `mysql`, `sys`) and KiwiPanel's own. Website databases are included, so such a backup can be downloaded but not restored on this page (see [Restore](#restore)).

## Databases

Every database, with its size, tables, character set and the website it belongs to, if any.

- **Create Database** makes an empty database, with no account and no website. Give it a name (letters, digits and underscore, up to 64 characters) and a character set (`utf8mb4` is recommended).
- **Delete** asks you to type the database's name. Accounts and their grants stay: delete them on the Users page.
- A website's database shows its website. Its menu opens the website's **Database** tab, where it is deleted or changed. **Restoring** means its website is restoring it from a backup.
- **Website deleted · needs attention** marks a database left by a website that was deleted before databases were removed with it. Drop the database and its account on the server by hand, then use **Forget record** in its menu.
- **Records left by deleted websites** lists databases that are gone from MariaDB but still recorded. Use **Forget record** on each once its account is gone too.

## Users

Every MariaDB account (`username@host`) and its grants.

- **Create User**: a username (letters, digits, `_` and `-`, up to 32 characters), a host and a password. The host is **Localhost** (connections from this server only), **Any host (%)** or a pattern of your own. `%` does not open the firewall, and MariaDB listens only where its own configuration says.
- The password needs 16 characters or more, with an uppercase and a lowercase letter, a digit and a symbol. **Generate secure password** makes one.
- **Manage Grants** gives an account rights on one database: read only, read and write, common access, all, or a list of your own. A preset only adds rights; use **Revoke** under **Current Grants** to remove them. Only databases that belong to no website are listed, and no grant here is server-wide.
- **Change Password** and **Delete** (type `username@host` to confirm). An application still using the old password fails on its next connection.

The accounts MariaDB and the server rely on (`root`, `mysql`, `mariadb.sys`, `debian-sys-maint`, `kiwipanel` and the like) cannot be changed here. A website's account shows its website and is managed there.

## Backups

One list of every MariaDB backup on the server: the server-level ones made here and the websites' own. Filter it by kind: **Scheduled**, **Manual**, **Imported**, **Safety copies** (taken before every restore), **Before a website delete**, **Server-level**.

Each backup's menu has:

- **Download** the dump. Offered only while the file matches its recorded checksum. **Copy SHA-256** copies that checksum.
- **Delete Backup**. Any backup can be deleted here, safety copies included.
- **Restore Backup**, for server-level backups only (see below). A website's own backup is restored from its website's **Database** tab.

**Create Backup** dumps the databases you select, or **All Databases** (a choice you make on purpose). Website databases are marked **website database** in the list; a backup holding one cannot be restored here, nor into the website. Back up a website's database with **Back up now** on its **Database** tab instead. A backup holds tables, data, routines, triggers and events. It is refused before it starts when the disk has too little room for it.

The longest restore allowed and whether website owners may restore their own databases are set on **Backups › Settings**.

### Restore

Restore puts back every database the backup recorded, all of them: you cannot pick a few.

1. Open the backup's menu, **Restore Backup**.
2. Read the warning, keep **Create safety backup before restore** ticked (it is required) and type `RESTORE`.
3. Click **Restore Backup**.

The safety backup is taken first. A restore is not done in one step: if it fails halfway, the databases may be left half restored, and you put them back from the safety backup yourself. The file's checksum is checked before anything changes.

Restore here is refused for any database that belongs, or ever belonged, to a website, and for imported dumps. Those are restored on the website's **Database** tab, which replays a dump as the website's own account.

### Bring in a dump from elsewhere

A dump made on another server (`.sql` or `.sql.gz`) is brought in for a website's database, on its **Database** tab, under **Import a database**:

- **Upload a dump** from your computer, or
- copy it as root, by SFTP, to `/var/lib/kiwipanel/backups/mariadb/import/`, then **Show waiting files** and **Adopt for this database**.

The dump is checked (one database, no account or server statements) and stored as an **Imported** backup of that database; the file is removed from the import folder. Then restore it with **Restore…** on the same tab. See [Backups and Restore](/features/backup-restore/).

## Where the files are

Backups are kept in `/var/lib/kiwipanel/backups/mariadb/`, readable by root only. Each dump has a `.json` file beside it with its record; do not rename or delete files there by hand, use the Backups page.

## Who can do this

Administrators. A demo account sees every page but changes nothing, and cannot download a backup. Importing a dump into a website's database is for administrators too. Website owners use their website's **Database** tab.

## Troubleshooting

| What you see | What to do |
|---|---|
| "Restore unavailable: …" on a backup | The reason follows. A website's database is restored from its website's [Database tab](/website/database/). |
| A backup made with Quick Backup cannot be restored | It holds website databases. Back up server-level databases by name with Create Backup. |
| **Download unavailable: the file does not match its record** | The file changed or was damaged after the backup. Use another backup. |
| An account's actions are greyed out | It is a protected account, or it belongs to a website. |
| A database you need is not in the Manage Grants list | It belongs to a website. Its account is managed on the website's Database tab. |
| The import folder lists no file | Check that the file is in `/var/lib/kiwipanel/backups/mariadb/import/`, ends in `.sql` or `.sql.gz`, and is a regular file. |
