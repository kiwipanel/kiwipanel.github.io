---
title: "The Restore Page"
description: "Put a website, one database or KiwiPanel itself back from a backup on this server or at an off-server place, and make a website removed for good again from its backups."
lastUpdated: 2026-12-12
---

**Backups › Restore** puts things back from backups: a website's files and databases, one database, a website that was removed for good, or KiwiPanel's own state. The backup can be on this server or at an off-server place; a copy at a place is brought back and checked first.

To bring a website over from another server, use [Import a website](/migrate/import-website/) instead. A website deleted within the grace period comes back from [Recently deleted](/website/recently-deleted/), exactly as it was; this page is for what is past that.

## Quick start

1. Open **Backups › Restore** and choose **Restore a website**.
2. Choose the **Website**, where the backup is (**From**), and **What**: **Files and databases**, **Files only** or **One database**.
3. Pick a backup in the list, then click **Check**.
4. Read the review: what comes from which backup, and anything refused.
5. If the backup comes from a place, give your [backup key file](/backups/decryption-key/).
6. Type the website's domain (or the database's name) to confirm, and click **Restore**.

Restores of a single website's files are also on its own Backups tab: see [Restoring a backup](/website/backup/). This page adds copies at a place, the choice of a backup for each database, and the cases below.

## Restore a website

The page goes in three steps, **Choose**, **Review** and **Restore**, one at a time.

### Choose

- **Website**: any website on this server.
- **From**: **This server**, or one of your places. A place can take a few seconds to list, and only its newest 2,000 copies are listed.
- **What**:
  - **Files and databases**: a website archive, and each database from a backup.
  - **Files only**: a website archive; the databases are left as they are.
  - **One database**: one database from one of its backups.

Each archive in the list shows when it was made, its size and badges:

- **Files and databases** or **Files only**: what the archive holds. A full archive holds the website's databases, and they are restored with the files.
- **Differential**: it holds only the changes since a full backup, and is restored together with that full backup.
- For a copy at a place: whether it was checked, and with which key. "older key …xxxxxx" means it needs the file of a key used before a [key change](/backups/decryption-key/#change-the-key). "made before encryption" marks a copy made before a backup decryption key was set: it cannot be proven this server's, and it is not brought back from this page.

With a files archive and **Files and databases**, choose a backup for each database. The one taken closest to the archive (within 36 hours) is chosen first; **leave unchanged** keeps a database as it is.

### Review

**Check** changes nothing. The review shows a table of each part: what it comes from, what it goes into, and where it is (on this server, or brought back from the place). Database parts show about how long they take. Databases not in this restore are listed as unchanged.

When a backup chosen at a place is also on this server, it is restored from this server: nothing is downloaded and no key is needed.

A restore is refused before anything changes when, for example:

- a backup or restore of this website is already running;
- the copies chosen were made for different backup decryption keys: restore the files and the database one at a time, each with its own key;
- a database restore would take longer than **Longest restore allowed** on [Backups › Settings](/backups/settings/);
- a database backup does not match a database of this website.

The website stays online during a restore. Visitors may briefly see the new files with the old database. Every step keeps a copy of what it replaces.

### Restore

The steps run in order: bring back from the place (if needed), restore the files, restore each database. Each shows its progress.

- **Restore completed.**
- **Partial**: the steps marked done were restored, each with its safety copy; the rest was not. Nothing was rolled back.
- **Failed: nothing was changed on the website.**

A copy of the files that fails part-way is put back at once. When the files were restored, the page links to the website's Backups tab, where **Undo** puts the files back as they were before. A database restore has its own **Undo** on the website's [Database tab](/website/database/).

A reloaded page finds a running restore and follows it. **Restores in the last 24 hours** lists the others.

## A database the website no longer has

Backups of a database that is no longer the website's are listed under **Backed up, but no longer a database of this website**. They cannot be chosen until the database exists again. Each comes with what to do:

- If the website's names still lead to that database name, add it again on the [Database tab](/website/database/) with the suffix the page names, type the password the website's configuration holds (such as `DB_PASSWORD` in `wp-config.php`), then restore it here.
- If the name cannot be used again, restore the files only. To get the data back, add a new database, import the backup into it, and put the new database's name, user and password in the website's configuration file.

## Deleted websites

This card lists websites removed for good whose backups still exist, on this server or at a place. One is made again as a new website from a backup: its files, its databases and its settings.

Each row says when it was removed and by whom, its owner, and how many backups are left where. A row may say why it cannot be made again:

- **its domain belongs to another website here now**;
- only the database copies taken when it was removed are left, and no backup of its files: restore them by hand on the MariaDB page;
- **made again from these backups**: it is a website here now, with a link to it.

To make one again:

1. Click **Restore from backup**.
2. Choose **From** and a backup. For a backup at a place, give your backup key file; it is used for that download only.
3. The backup is read; nothing has been changed yet. Review:
   - **Owner** and **PHP version**.
   - **Databases**: for each, **The copy taken when it was removed** (chosen when it is newer), **This backup's own copy**, or **Leave it empty**.
   - **Comes back**, **Kept from this server's KiwiPanel copy made before it was removed**, and **Not brought back (to do by hand)**.
4. Type the domain to confirm and click **Make it again**.

The databases are made again under their old names. Where this server has a KiwiPanel copy from before the removal, their old passwords come back too. The removed website's backups on this server show on the new website's Backups tab as **From before it was removed**.

## KiwiPanel itself

A copy of KiwiPanel holds its database and its keys. KiwiPanel's own copies exist at a place only encrypted, so bringing one back always needs your backup key file.

1. Choose the place and give your key file.
2. Pick a copy and bring it back. It goes into a folder on this server, listed under **Brought back to this server**, and is removed after 7 days.
3. Run the commands the page shows, on the server as root:

   ```bash
   kiwipanel panel backup check <path>
   kiwipanel panel restore <path>
   ```

Restoring KiwiPanel stops the panel, so no button does it. What the restore does, and how to undo it, is in [Restore KiwiPanel](/features/backup-restore/#restore-kiwipanel). **Delete** removes a brought-back copy from this server; it stays at the place.

## Who can do this

Full administrators only. Website owners restore their own website's files on its Backups tab and, if the administrator allows it, their own databases on the Database tab: see [What owners may do](/website/backup/#what-owners-may-do). Demo accounts see the page and cannot restore.

## Troubleshooting

| You see | What to do |
|---|---|
| "… of this website is running: try again when it is done" | Wait for the backup or restore in progress to end. |
| "the copies chosen were made for different backup decryption keys" | Restore the files and the database one at a time, each with its own key. |
| A copy carries "older key …" | Give the file of that key, kept after the key change. |
| A copy carries "made before encryption" | It cannot be proven this server's, so the page does not bring it back. Root can, on the server: see [Bring a copy back while the server still runs](/features/restore-off-server/#bring-a-copy-back-while-the-server-still-runs). |
| A database restore is refused as too long | Raise **Longest restore allowed** on [Backups › Settings](/backups/settings/). |
| A backup is under **Backed up, but no longer a database of this website** | Follow the advice under it, then restore it. |
| A deleted website has no **Restore from backup** button | Its row says why: its domain is in use, or no files backup is left. |
| No archive is listed at a place | Choose another place, or **One database**. |
| Partial | The steps marked done were restored; read the failed step's message. Use **Undo** on the Backups tab or the Database tab to go back. |

## Related

- [Backups and Restore](/features/backup-restore/)
- [Website backups](/website/backup/)
- [Off-Server Copies and Places](/backups/offsite-places/)
- [The backup decryption key](/backups/decryption-key/)
- [Recently deleted](/website/recently-deleted/)
