---
title: "Backups and Restore"
description: "What KiwiPanel backs up, where each backup lives, and the four Backups pages: This server, Off-server copies, Restore and Settings."
lastUpdated: 2026-12-26
---

This page is the overview of backups on a KiwiPanel server: what is backed up, where it is kept, and how to bring it back. One website's **Backups** tab has its own page: [The Backups tab](/website/backup/).

## Quick start

1. **Give each website automatic backups.** Open the website's **Backups** tab and click **Configure**. A good start: daily, **Full Backup**, keep 7. Or save a [backup policy](#backups--settings) that gives every new website a schedule.
2. **Turn on off-server copies.** Open **Backups › Off-server copies**, confirm the backup decryption key the installer showed, and add a place. See [Off-server copies](#backups--off-server-copies).
3. **Keep the backup key file** somewhere other than this server.
4. **Look at Backups › This server** now and then: **Needs attention** should be empty and there should be room for backups.

KiwiPanel backs itself up every day and before every update without any setup.

## What is backed up

### Website backups

A website backup is one archive (`.tar.zst`) of the website's folder, with a record of its settings.

- **Full Backup** holds the files and each of the website's databases. **Files Only** holds the files.
- A schedule can make **differential** backups between full ones: each holds only the files changed since the last full backup (and every database in full). A differential is restored together with its full backup, and a full backup cannot be deleted while a differential still needs it.
- Made by the website's owner or an administrator with **Create Backup**, or by the schedule. Only scheduled backups run at low disk and CPU priority. The server runs at most two backups at a time; the others wait.
- Kept in `/var/lib/kiwipanel/backups/websites/<website number>/`, owned by root.

What a backup leaves out, the 3,000,000-file limit, schedules, restore and Undo are on [The Backups tab](/website/backup/).

### Database backups

A database backup is a dump of one MariaDB database, kept in `/var/lib/kiwipanel/backups/mariadb/`. Each has a kind:

- **Manual**: **Back up now** on the website's **Database** tab, or a dump that a website restore brought back. Kept until deleted.
- **Scheduled**: a database's own schedule. The schedule keeps its number.
- **Imported**: a dump made elsewhere and imported. Kept until deleted.
- **Safety**: taken automatically before every database restore and every Undo. KiwiPanel keeps the newest 3 and anything younger than 7 days.
- **Before delete**: taken when a website is deleted with **Back up the databases** ticked. Kept until an administrator deletes it.

A full website backup also holds dumps of the website's databases, inside its archive.

### KiwiPanel itself

A copy of KiwiPanel's own state: its database, the key that decrypts the stored database passwords, its journals and configuration, the certificates and `/etc/kiwipanel`. The agent makes one every day, before every KiwiPanel update, and when an administrator clicks **Back up now** on **Backups › This server**. Copies are kept in `/var/lib/kiwipanel/backups/panel/` (root only), read back and checked before they are listed.

KiwiPanel keeps the newest 7 automatic copies plus the newest of each of the last 7 days and of each of the last 4 weeks (in the server's time), and separately the newest 7 **Back up now** copies. Pressing **Back up now** never pushes out an automatic copy.

:::danger[A KiwiPanel copy holds every secret on the server]
It holds the key that decrypts every stored database password, next to the database it decrypts, and the MariaDB root password. That is why the panel never offers one for download. If you copy one off the server by hand (`scp` as root), keep it as carefully as the server's root password.
:::

### Backups on the server do not survive losing the server

Every backup above is on the same disk as the websites. Backups protect you from mistakes, broken updates and damaged files, not from a failed disk or a deleted VPS. **Off-server copies** cover that case.

## Backups › This server

**Backups › This server** shows every backup on the server at a glance. Administrators only.

- **Four tiles**: websites backed up, the newest website backup, room for backups, and the state of the off-server copies.
- **Needs attention** (shown only when not empty): a website whose last two scheduled backups failed, a database schedule that is failing, a website with no backup in 7 days and no schedule, a website below the backup policy, a deleted website whose leftovers take more than 1 GB, and backup space shorter than twice the largest archive.
- **KiwiPanel itself**: the copies of KiwiPanel's own state, with **Back up now**. Its **What is kept, and how to copy or restore one** note gives the restore commands.
- **Storage**: free and usable space on each filesystem that holds backups, and what each kind of backup takes.
- **Backup policy**: one line saying whether a policy is saved, with a link to **Backups › Settings**.
- **Websites**: each website's last backup, schedule, archives and database backups. Search by website or owner, sort, or show only the ones that need attention.
- **Recent activity**: backups and restores across all websites.
- **Leftovers**: archives of websites that were deleted, and archives no website's list shows. Nothing there is deleted until you click **Delete**.
- **Unattributed backup storage** (when disk limits are used): backups whose owner cannot be read. They count toward no client's backup allowance.

Every other action is on the website's own tabs, on **Backups › Restore**, or on **MariaDB › Backups** for server-level databases.

## Backups › Off-server copies

**Backups › Off-server copies** keeps a copy of every backup somewhere else, encrypted, at places you own.

- **Places**: up to 3, each active or paused: an S3-compatible bucket, an SFTP server, or a folder in Google Drive, Dropbox, pCloud, Koofr or Box. Google Drive and Box come with v0.9.52.
- **When**: after every backup, every hour, and on **Copy now**. A copy is never overwritten. Removing a place stops copying there and deletes nothing at the place.
- **What**: website archives and database backups (never safety copies), and KiwiPanel's own copies only while encryption is on.
- **Proof**: copies are read back and checked. The page's headline is the same verdict as the health check `kiwipanel:offsite_copies`.

How to set up each provider, and what each status means: [Off-server places](/backups/offsite-places/).

### The backup decryption key

Every off-server copy is encrypted to your **backup decryption key** before it leaves the server. The server keeps only the key's public half. The installer makes the key and shows it once; **no place copies anything until it is confirmed** on **Backups › Off-server copies**. Keep the **backup key file** away from the server: without it, nobody can open the copies, by design. Confirming, changing and turning off the key: [The backup decryption key](/backups/decryption-key/). Opening copies without the server: [Recovering Off-Server Copies](/features/restore-off-server/).

## Backups › Restore

**Backups › Restore** restores a website (files and databases, files only, or one database) from this server or from a place, after checking everything first. It also makes again a website removed for good, from a backup that still exists, and brings a KiwiPanel copy back from a place. Full administrators only. See [The Restore page](/backups/restore/).

A deleted website still waiting in **Websites › Recently deleted** comes back from there, exactly as it was. A website from another server comes in through [Migrate](/migrate/).

:::caution[A restore from the Backups tab does not restore databases]
A restore on the website's **Backups** tab puts back the files only. It brings each database dump in the archive to the **Database** tab as a backup, without loading it. The Restore page does both in one go.
:::

## Backups › Settings

**Backups › Settings** holds the rules every backup follows: the backup policy for website owners (only the root administrator saves it), the rules of the off-server copies (what is copied, the speed limit, how far back the first copy reaches, how long places keep copies), the longest database restore allowed, and whether owners may restore their own databases. See [Backup settings](/backups/settings/).

## Database backups on the Database tab

Each website's databases are backed up, imported and restored on its **Database** tab, with an **Undo** for the last restore that changed a database. Owners can restore only when an administrator allows it on **Backups › Settings**. See [The Database tab](/website/database/). Administrators see every MariaDB backup on the server on **MariaDB › Backups**.

## Deleting a website

A deleted website first waits in **Websites › Recently deleted**. The delete dialog's **Back up the databases** (ticked by default) keeps a dump of each database, taken when the website is removed for good; if a dump fails, no database is dropped. Unticked, no dump is taken. **Also delete its backups on the server** (full administrators, unticked by default) removes its archives and database backups too; left unticked, they appear under **Leftovers**. See [Deleting a website](/website/create/#deleting-a-website).

## Restore KiwiPanel

KiwiPanel is restored on the command line, as root. It is for a broken update, a damaged panel database, or a configuration file you want back. It needs neither a working panel nor a working database.

:::caution[Restoring KiwiPanel forgets what came after the copy]
Websites, databases and settings created after the copy are unknown to the panel afterwards. Their files and databases stay on the server, but the panel no longer lists them. Pick the newest copy from before the problem.
:::

### Pick a copy

```bash
kiwipanel panel backup list
```

Each copy shows when it was made, why (Daily, Back up now, Before an update), the KiwiPanel version, how many websites, users and databases it holds, its size and whether it was checked. `kiwipanel panel backup show <copy>` prints everything about one copy; `kiwipanel panel backup check <copy>` verifies it without changing anything; `kiwipanel panel backup` makes one now.

A copy is named by its name, by a unique start of it (`20261022T01`), or by `newest`, `newest-daily` or `before-update`.

### Put back everything

```bash
kiwipanel panel restore before-update
```

The command verifies the copy, shows its time, version, counts and the files it will replace, and asks you to type `restore` (`--yes` skips that). It then stops the panel and the agent, keeps every file it replaces, puts back the panel database, its keys, the configuration and the journals, checks the database, starts the agent and the panel, waits until the panel is ready, and decrypts one stored database password to prove the key matches. If any step fails, it puts every file back and starts the services again.

A copy whose database is newer than the installed KiwiPanel is refused: update KiwiPanel first, or restore a copy made before the update. Prefer a copy made by the KiwiPanel version that is installed.

### Put back one file

```bash
kiwipanel panel restore newest-daily --only /opt/kiwipanel/config/lsws/vhosts/example-com/vhconf.conf
```

No service is stopped. `--only` takes a file or a folder and can be repeated. It is also the only way to restore `/opt/kiwipanel/meta`, `/etc/kiwipanel` or `/opt/kiwipanel/ssl`, which a plain restore leaves alone.

### Undo

```bash
kiwipanel panel restore undo
```

Puts back what the last restore replaced, exactly as it was.

### A copy from elsewhere

A copy brought back from a place by the **Restore** page is ready to restore by its path:

```bash
kiwipanel panel restore /var/lib/kiwipanel/backups/brought-back/panel/panel-20261023T020000Z.tar.zst
```

A copy you fetched yourself needs its `.meta.json` beside it under the same name. For a copy taken from a place by hand, that file is the decrypted `<copy>.meta.json.full.age`, not the two-line sidecar next to it (see [Recovering Off-Server Copies](/features/restore-off-server/)). A copy given by path restores the core set only (the database, its keys, the configuration and journals), and its files get this installation's owners.

### When the `kiwipanel` command itself is broken

Use the first that runs:

1. `kiwipanel panel restore <copy>`, normally.
2. `kiwipanel-agent state restore <copy>`: the same restore built into the agent, for when the `kiwipanel` binary is broken. The updater installs and checks the agent first, so it is the likelier one to work after a failed update.
3. When neither program runs: put the release's binaries back (download them into `/opt/kiwipanel/bin`, then [`kiwi fix`](/reference/kiwi/)), then step 1. kiwi 1.4.0 and older also had a `kiwi restore`; it was removed in kiwi 1.5.0.
4. The manual steps in `README-RESTORE.txt` inside every copy:

   ```bash
   tar -xOf /var/lib/kiwipanel/backups/panel/<copy> README-RESTORE.txt | less
   ```

   Paste them as written: they type `\cp`, not `cp`, because root's `cp` on most servers asks before every overwrite.

If the server lost power during a restore, nothing is needed by hand: both services roll back an interrupted restore before they start. Every restore, check, undo and recovery is logged to `/var/log/kiwipanel/state-restore.log`.

<details>
<summary>Restoring KiwiPanel on a new server</summary>

A KiwiPanel copy does not hold the websites' files, Linux users or databases. Restoring it on a fresh server brings back records of websites that are not there. To rebuild a server, bring the websites over with **Migrate** instead (see [Recovering Off-Server Copies](/features/restore-off-server/)).

</details>

## Free space

Every backup and restore checks the free space it needs **before** it changes anything, on each filesystem it writes to, and keeps a reserve free: 1 GB or 5 % of the filesystem, whichever is larger. When the room is not there, it refuses with the figures and says that nothing was changed. While a website backup writes its archive, KiwiPanel keeps watching and stops at the reserve.

To free space, delete backups you no longer need: on the website's **Backups** tab, in a database's **Restore…** dialog, on **MariaDB › Backups**, or under **Leftovers** on **Backups › This server**. Manual backups stay until someone deletes them.

## Who can do what

- **Website owners**: back up, restore and undo their website's files, download its backups, change its schedule and delete backups within the backup policy; restore their own databases only when allowed.
- **Administrators**: every Backups page, the Restore page, database backups and imports, off-server places and rules, the restore limits, KiwiPanel's **Back up now**.
- **Root administrator**: the backup policy, and replacing the key made at install (with the rescue token).
- **Root on the server**: restoring KiwiPanel itself.

## Troubleshooting

| You see | What to do |
|---|---|
| A backup or restore refused for space | Delete old backups or make room on that filesystem. Nothing was changed. |
| A website restore ends **Partial** | The files are back; some database dumps could not be brought to the Database tab. Read the reason, then restore those databases from another backup. |
| A database restore refused as too long | Raise **Longest restore allowed** on **Backups › Settings**, or restore a smaller backup. |
| A full backup cannot be deleted | A differential still needs it. Delete its differentials first. |
| Scheduled backups in **Needs attention** | Open the website's **Backups** tab and read the error on the failed runs. |
| Off-server copies do not start | Confirm the backup decryption key on **Backups › Off-server copies**: no place copies until one is confirmed. |
| The off-server headline is not green | Open the place; **Test connection** shows what the place answers. |
| `kiwipanel panel restore` says an update or another restore is running | Wait for it to finish, then try again. |
| `kiwipanel panel restore` refuses a copy with a newer schema | Update KiwiPanel first, or restore a copy made before the update. |
| `kiwipanel panel restore <path>` says the sidecar is missing | Put the copy's `.meta.json` beside it. From a place, decrypt `<copy>.meta.json.full.age` into it. |

## Related

- [The Backups tab](/website/backup/)
- [The Database tab](/website/database/)
- [Off-server places](/backups/offsite-places/)
- [The backup decryption key](/backups/decryption-key/)
- [The Restore page](/backups/restore/)
- [Backup settings](/backups/settings/)
- [Recovering Off-Server Copies](/features/restore-off-server/)
- [Rescue Token](/features/rescue-token/)
