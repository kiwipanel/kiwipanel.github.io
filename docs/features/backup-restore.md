---
title: Backups and Restore
description: Back up and restore websites, their databases and KiwiPanel itself. What to set up once, what to keep an eye on, what KiwiPanel already takes care of, and every screen and command.
---

# Backups and Restore

KiwiPanel backs up three things. Each has its own place to restore from, and every restore checks free space and keeps a way back before it changes anything.

| Kind | What it holds | Made by | Restored from |
|---|---|---|---|
| **Website backups** | The website's files, and with a full backup its databases | **Create Backup** or a schedule, on the website's **Backups** tab | The same tab, or the **Restore page** |
| **Database backups** | One MariaDB database | The website's **Database** tab, a schedule, an import, and every restore (a safety copy) | The website's **Database** tab, the **Restore page**, or **MariaDB → Backups** for administrators |
| **KiwiPanel itself** | The panel's database, its encryption key, its configuration and journals | The server, daily and before every update; **Back up now** on the Backups page | The command line: `kiwipanel panel restore` |

All of them can also be copied **off the server**, encrypted, to places you own.

The first half of this page is practical: what to set up, what deserves your attention, and what you can stop worrying about. The second half, [Screen by screen](#screen-by-screen), describes every screen, setting and command.

## Set this up once

1. **Turn on automatic backups for each website.** Open the website, then **Backups → Configure Automatic Backups**. A good start: **daily**, **full**, keep **7**.
2. **Turn on off-server copies.** Open **Backups → Off-server copies** and add a place: an S3-compatible bucket, an SFTP server or Dropbox. Up to 3 places. Keep **encryption** on.
3. **Keep the recovery sheet.** When you turn encryption on, KiwiPanel shows a recovery sheet and asks you to type its check code back. Print it or save it **somewhere other than this server**. See [what the sheet is for](#the-recovery-sheet-is-the-only-way-to-read-encrypted-copies-without-the-server).
4. **Look at the Storage card** on the **Backups** page. Backups live on the same disk as your websites; make sure there is room for the number you keep.

That is all. KiwiPanel also backs itself up daily and before every update, without any setup.

## Things to pay attention to

### Backups on the server do not survive losing the server

Every backup is stored under `/var/lib/kiwipanel/backups/` on the same server. They protect you from mistakes, broken updates and damaged files, but not from a failed disk, a deleted VPS or a provider's outage. **Off-server copies** are what cover that case. Without them, losing the server means losing the backups too.

### The recovery sheet is the only way to read encrypted copies without the server

Encrypted off-server copies can only be read with the key on the recovery sheet. If the server is gone and the sheet is gone, the copies are unreadable, by design.

- Keep the sheet away from the server: on paper, or in your password manager.
- Encryption is chosen when off-server copies are first turned on, and cannot be switched afterwards.
- [Recovering Off-Server Copies](../features/restore-off-server) shows how to use the sheet on another computer.

### Restoring a website does not restore its databases

A website restore puts back the **files**. It brings each database dump in the archive back to the website's **Database** tab as a backup, but does not load it. Open the **Database** tab and restore each database from that backup. That restore has its own safety copy and **Undo**.

The [Restore page](#the-restore-page) does both in one go: it checks everything first, then restores the files and each database in order.

### Choose "Full" unless you back up databases separately

| Backup type | Holds | Choose it when |
|---|---|---|
| **Full** | Files **and** databases | Almost always. |
| **Files only** | Files | The databases have their own schedule on the Database tab, or the site has no database. |

In a full backup the databases are dumped first and the files right after. They are close in time but not one instant: an order placed during the backup can be in the database and missing a file, or the reverse.

### Backups take disk space, and manual ones stay until you delete them

- Each archive is a full copy of the website. Seven daily backups of a 2 GB site take up to about 14 GB; compression usually makes it less.
- Scheduled backups beyond the number you keep are deleted automatically. **Backups you make by hand are kept until you delete them.**
- Every backup and restore keeps a reserve free on the disk: 1 GB or 5 % of the filesystem, whichever is larger. When the room is not there, it refuses before starting.

Clean up from the website's **Backups** tab, a database's **Restore…** dialog, or the **Leftovers** on the Backups page.

### Undo covers the last restore only

After a files restore, **Undo this restore** puts the website back as it was just before. KiwiPanel keeps one such copy per website: the next restore or Undo replaces it. The copy takes as much space as the website itself.

For a database, **Undo** returns it to before the last restore that changed it.

### An old backup brings old code back

Restoring last month's backup restores last month's plugins and themes, including the ones a security update has since fixed. After restoring an older backup, update the website's software again.

### Deleting a website keeps its backups, unless you ask

By default the website's archives and database backups stay on the server and appear under **Leftovers** on the Backups page, until you delete them. Administrators can tick **Also delete its backups on the server** when deleting the website. Either way, a **before delete** copy of each database is always kept, so the delete can be undone.

### What a backup leaves out

- **Logs, temporary files, caches and `.ssh`.**
- **Anything mounted inside the website**, such as a network share. KiwiPanel never copies, overwrites or deletes inside a mount. If you keep data on a mounted share, back that share up where it lives.

### Long database restores are refused up front

Before restoring a database, KiwiPanel estimates how long it will take from this server's measured speeds. Beyond the **longest restore allowed** (6 hours by default; 12, 24 or 48 on **MariaDB → Backups**), it refuses before changing anything. The same limit sets how large an imported database can be.

### Website owners restore databases only if you allow it

Owners can back up and restore their website's files. Restoring their own databases is **off** until an administrator allows it on **MariaDB → Backups**. When allowed, an owner restores only their own website's backups, at most 5 times per database a day. An owner's restore runs as the website's own MariaDB user, never as root.

### KiwiPanel's own copies hold every secret

A copy of KiwiPanel holds the key that decrypts every stored database password, and the MariaDB root password. That is why the panel never offers one for download, and why off-server copies include KiwiPanel's own copies **only while encryption is on**. If you move a copy by hand, treat it like the server's root password.

### Restoring KiwiPanel forgets what came after the copy

`kiwipanel panel restore` puts the panel back as it was when the copy was made. Websites, databases and settings created after that are unknown to the panel afterwards. Their files and databases stay on the server, but the panel no longer lists them. Pick the newest copy from before the problem.

### Off-server copies: keep an eye on the headline

The **Off-server copies** page's headline says whether copies are current and proven. The same verdict feeds the health check `kiwipanel:offsite_copies`. The activity log records **offsite_copies_failing** after three failed runs, and **offsite_readback_failed** when a copy read back does not match.

- By default, copies older than **30 days** are deleted at each place. If your provider already expires old files (an object lifecycle rule), choose the setting that leaves deletion to the provider.
- While a copy that failed its check stands, KiwiPanel deletes nothing at that place, so you never lose the good ones while investigating.

## Things you do not have to worry about

| | |
|---|---|
| **The disk filling up during a backup or restore** | Free space is checked on every disk involved **before** anything is written. If it does not fit, nothing is changed and you see the figures. |
| **A restore failing half-way** | KiwiPanel set a copy of the website aside first. If putting the files back fails, it copies the website back at once: "nothing was changed". |
| **Losing the current database when restoring** | Every database restore makes a **safety** copy first, and **Undo** puts it back. |
| **Deleting a website by mistake** | Each database is backed up **before** the delete, and the copy is always kept. If a backup fails, no database is dropped. |
| **A broken KiwiPanel update** | KiwiPanel copies itself before every update. `kiwipanel panel restore before-update` puts it back, with an undo. If even that command is broken, there are fallbacks down to plain shell steps inside every copy. |
| **Power loss during a KiwiPanel restore** | At the next start, an interrupted restore is rolled back before any service runs. |
| **Backups slowing your websites** | Backups run in the background at low disk and CPU priority. |
| **Silently damaged off-server copies** | Each copy's checksum is checked before upload. KiwiPanel later reads copies back and compares them; a mismatch raises an alert. **Check now** re-reads the newest copies on demand. |
| **Old off-server copies piling up** | Deleted after 30 days, except the newest and the newest proven copy of each website and database, which are always kept. |
| **Storage credentials leaking from the panel** | Keys and passwords for your places are stored encrypted and never shown again after you save them. |
| **A restore touching a mounted network share** | Shares mounted inside a website are never copied, overwritten or deleted. |
| **A restored dump running something harmful** | Imported dumps, and every owner's restore, run as the website's own MariaDB user, never as root. |

## Which restore to use

| You need to bring back | Use |
|---|---|
| A website's files | The website's **Backups** tab → **Restore** |
| A database | The website's **Database** tab → **Restore…** |
| A website and its databases together, or anything from an off-server copy | The [Restore page](#the-restore-page) (administrators) |
| One deleted or edited file | **Download** the archive and take the file from it, or restore the whole website and **Undo** if needed |
| A broken panel, or a panel setting edited by mistake | `kiwipanel panel restore` on the server, see [KiwiPanel itself](#kiwipanel-itself) |
| Everything, after losing the server | A new server, then [Recovering Off-Server Copies](../offsite-recovery.md) |

## A five-minute monthly check

1. **Backups** page: **Needs attention** is empty, and the Storage card has room.
2. **Off-server copies**: the headline is green, and every place shows recent copies.
3. Download one website archive and open it on your computer. A backup you have never opened is a backup you are hoping works.

---

## Screen by screen

The rest of this page describes each screen, setting and command in turn.

## The Backups page

Administrators open **Backups** in the sidebar for the whole server at a glance:

- **Needs attention**: websites whose scheduled backups failed, websites with no backup in 7 days and no schedule, leftovers over 1 GB, and low backup space.
- **Storage**: free, usable and reserved space on each filesystem that holds backups, and how much each kind of backup takes.
- **Websites**: each website's last backup, its schedule, and its archives and database backups, with links. Search by website or owner.
- **Recent activity**: backups and restores across all websites.
- **KiwiPanel itself**: the copies of the panel's own state, with the restore command beside each one.
- **Leftovers**: backups of websites that no longer exist, and archives no website lists, each with **Delete**.

The page itself only reads and deletes leftovers. Every other action is on the website's own tabs, the [Restore page](#the-restore-page) and [Off-server copies](#off-server-copies).

## Website backups

Open the website, then its **Backups** tab. The website's owner and administrators can use it.

### What a backup holds

| Backup type | Contents |
|---|---|
| **Full** (recommended) | The website's files and each of its databases |
| **Files only** | The website's files |

Left out of every backup: logs, temporary files, `.ssh` and caches, and anything mounted inside the website.

Archives are `tar.zst` files (`tar.gz` on a server without `zstd`), named with the website's number, the time in UTC and the type, for example `backup_8_20261023_020000_full.tar.zst`.

### Back up now

Click **Create Backup**, choose the type, and confirm. The backup runs in the background at low disk and CPU priority, and the history shows its progress. A backup you make by hand is kept until you delete it.

### Automatic backups

Click **Configure Automatic Backups**:

| Setting | Choices |
|---|---|
| Frequency | Daily, weekly or monthly |
| Backup time | In the server's time zone; choose off-peak hours |
| Scheduled backups to keep | 1 to 365 |
| Backup type | Full or files only |

After each scheduled backup, older **scheduled** backups beyond the number you keep are deleted. Backups made by hand never count toward that number.

::: tip How many to keep
Daily with 7 keeps a week. Weekly with 4 keeps a month. Each archive is a full copy, so multiply by the website's size before choosing.
:::

### Download

**Download** in the history saves the archive to your computer. Downloads resume if the connection drops. Demo accounts cannot download.

### Restore a website

Click **Restore** on a backup and confirm. The restore:

1. Checks there is room for everything it will write, before it writes anything. If there is not, it refuses with the figures and changes nothing.
2. Unpacks and verifies the archive in a staging folder.
3. Sets a copy of the current website aside. It is kept after the restore, so the restore can be undone.
4. Puts the files back with the modes they had in the archive. What the backup left out, such as logs, stays as it is. If this copy fails part-way (a file that cannot be replaced, a full disk), KiwiPanel copies the website back from the copy set aside in step 3 at once, and the restore ends **Failed** with "the website was put back as it was before the restore: nothing was changed".
5. Brings each database dump in the archive back to the website's **Database** tab as a manual database backup.

::: warning A website restore never changes a database
Step 5 only makes the databases available to restore. Open the **Database** tab and restore each database from its backup, see [Restore a database](#restore-a-database).
:::

A restore that could not bring back every database dump ends as **Partial**, with the reason. The files are restored in either case.

In the rare case that putting the website back fails too, the message starts with **Website changed:**: the website is part old, part new. **Put the files back** on the Backups tab returns them to how they were before that restore, once the cause is fixed.

### Undo a files restore

After a restore, the website's **Backups** tab shows "The files were restored from … on …" with **Undo this restore**. Undo puts the website's files back as they were just before that restore:

- It first sets a copy of the files as they are now aside, so the Undo can itself be undone (**Undo the undo**).
- What a backup leaves out, such as logs, stays as it is, and so does anything mounted inside the website.
- It does not change any database. Each database restore has its own **Undo** on the Database tab.

Only the last restore or Undo can be undone. The copy takes as much space as the website itself, and Undo checks free space before it starts, like a restore.

### Delete

**Delete** removes the archive from the server. Deleting the website itself is covered under [Deleting a website](#deleting-a-website).

## Database backups

Each of a website's databases has its backups on the website's **Database** tab: **Restore…** opens the list. Administrators see every MariaDB backup on the server on **MariaDB → Backups**, with filters by kind and a search.

### The kinds

| Kind | Made when | Kept |
|---|---|---|
| **Manual** | You back up a database by hand, or a website restore brings a dump back | Until you delete it |
| **Scheduled** | A database's schedule runs | The schedule's number to keep |
| **Imported** | An administrator imports a `.sql` or `.sql.gz` made elsewhere | Until you delete it |
| **Safety** | Automatically, before every database restore and every Undo | The newest 3 and anything younger than 7 days |
| **Before delete** | Automatically, when a website is deleted | Until an administrator deletes it |

Administrators can delete manual, scheduled and imported backups in the **Restore…** dialog. Safety and before-delete copies cannot be deleted there, because they are how a restore or a website delete is undone. Safety copies are never copied off the server.

### Restore a database

Open the **Database** tab, click **Restore…** on the database, pick a backup and confirm. The restore:

1. Estimates how long it will take from this server's measured speeds, and refuses a restore longer than the **longest restore allowed** (6 hours by default; administrators set 6, 12, 24 or 48 hours on **MariaDB → Backups**).
2. Checks free space for the safety copy and the restore.
3. Makes a **safety** copy of the database as it is now.
4. Disconnects the database's sessions, clears it and loads the backup.
5. Checks the result.

**Undo** puts back the database as it was before the last restore that changed it, from that restore's safety copy, and makes a safety copy of its own first.

::: details Restores by a website's owner
An administrator decides on **MariaDB → Backups** whether owners may restore their own databases (off by default). When allowed, an owner may restore their own website's manual, scheduled and imported backups (never a safety copy, and never another website's backup), at most 5 times per database in 24 hours, and may Undo only a restore they started. An owner's restore always runs as the website's own MariaDB user, never as root.
:::

### Import a database from elsewhere

Administrators can import a dump made on another server: upload it in the import dialog, up to the size the longest restore allowed permits. The panel checks it and adds it as an **imported** backup, which you then restore into the database like any other backup. An imported dump is always loaded as the website's own MariaDB user.

## The Restore page

**Backups → Restore** (administrators) restores a website from one screen, in three stages: **Choose**, **Review**, **Restore**. The website's **Backups** and **Database** tabs have a **Restore page** button that opens it for that website.

- **The source** can be a backup on this server or a copy at one of your off-server places.
- **It checks everything first:** each database in the backup is matched to the website's database of the same name, and the same limits as the Database tab apply. If anything does not fit, nothing starts.
- **Then it runs in order:** it brings the copies back from the place when needed, restores the files, then restores each database. It stops at the first failure, with **Failed: nothing was changed** or **Partial** and the reason.
- **A database the website no longer has** is listed with its backups and the advice to add the database again under the name the backup expects.
- **A reloaded page** finds a restore that is still running and follows it.

## Off-server copies

**Backups → Off-server copies** keeps every backup also somewhere else. The page shows a headline verdict and, for each place, what is stored there.

| | |
|---|---|
| **Places** | Up to 3, each **active** or **paused**: an S3-compatible bucket (guided setup for common providers), an SFTP server (with this server's own SSH key and a confirmed host key), or Dropbox. Which to choose: [Choosing Where Off-Server Copies Go](../offsite-providers.md). |
| **Test connection** | Writes one small test file at the place and reports what the place answered. It tests the form as shown, saved or not. |
| **When copies happen** | After every backup, every hour, and on **Copy now**. Each backup is checked against its own checksum before it is uploaded. A copy is never overwritten, and nothing is synced away: only the retention below deletes. |
| **What is copied** | Website archives, database backups (except safety copies), and KiwiPanel's own copies only while encryption is on. |
| **Encryption** | Chosen when copies are first turned on, then fixed. The recovery sheet shows the key; copies start only after you type its check code back. |
| **Proving copies** | Each KiwiPanel copy is read back right after upload; once a week, the newest copy of each website and database not yet proven. **Check now** re-reads the newest copies even when already proven. |
| **Retention** | **30 days** by default, or none when your provider expires old files itself. The newest copy and the newest proven copy of each website and database are always kept, and nothing is deleted while a failed check stands. |
| **Removing a place** | Stops copying there. Nothing at the place is deleted. |

## Deleting a website

Deleting a website always makes a **before delete** copy of each of its databases first, so the delete can be undone. If a backup fails, no database is dropped.

Administrators also see **Also delete its backups on the server: N website archives and M database backups**, **unticked** by default:

- **Unticked**: every backup of the website stays on the server. The Backups page lists them under **Leftovers** with their size, to delete later.
- **Ticked**: after the website is deleted, its archives and its manual, scheduled and imported database backups are deleted too. Its before-delete and safety copies are always kept.

## KiwiPanel itself

KiwiPanel copies its own state to `/var/lib/kiwipanel/backups/panel/` (root only):

- once a day, and when the agent starts if the newest copy is a day old;
- before every KiwiPanel update;
- when an administrator presses **Back up now** on the Backups page.

Each copy is read back and compared with its checksums before it is listed.

### What a copy holds

| In the copy | Restored by default |
|---|---|
| The panel database | Yes |
| `data.key`, which decrypts every stored database password, and the CSRF key | Yes |
| The journals: which website owns which database | Yes |
| `/opt/kiwipanel/config`: `kiwipanel.toml` and the OpenLiteSpeed files KiwiPanel writes | Yes |
| `/opt/kiwipanel/meta`, `/etc/kiwipanel` (the MariaDB root password), `/opt/kiwipanel/ssl`, and OpenLiteSpeed's `httpd_config.conf` and the PHP security files for reference | Only on request, with `--only` |
| `README-RESTORE.txt` with the manual steps, and `SHA256SUMS` | Never; they are not live files |

Not in a copy: the KiwiPanel binaries, websites' files and databases, the backups themselves, and logs.

::: danger A copy holds every secret on the server
`data.key` sits next to the database it decrypts, and `/etc/kiwipanel/secrets.env` holds the MariaDB root password. That is why the panel never offers a copy for download. If you copy one off the server by hand, do it as root over SSH and keep it as carefully as the server itself.
:::

### Which copies are kept

| Group | Kept |
|---|---|
| **Automatic** (daily, before an update) | The newest 7, plus the newest of each of the last 7 days and of each of the last 4 weeks, in the server's time |
| **Back up now** | The newest 7 |

The two groups never push each other out: pressing **Back up now** many times never removes an automatic copy.

### Restore KiwiPanel

Restoring KiwiPanel is done on the command line, as root. It is for a broken update, a damaged panel database, or a configuration file you want back. It needs neither a working panel nor a working database.

#### Pick a copy

```bash
kiwipanel panel backup list
```

```
NAME                            MADE              AGE     WHY          VERSION  HOLDS                              SIZE      CHECKED
panel-20261022T014224Z.tar.zst  2026-10-22 08:42  2 h     Daily        0.9.14   12 websites, 3 users, 9 databases  268.2 KB  ✓
```

The question in an emergency is which copy is from **before** the thing went wrong: the time, the version and the counts answer it. `kiwipanel panel backup show <copy>` prints everything about one copy and every file in it. `kiwipanel panel backup check <copy>` verifies a copy without changing anything.

A copy is named by its name in the list, by any unique start of that name (`20261022T01`), or by `newest`, `newest-daily` or `before-update`, never by a row number. A copy brought back from elsewhere (with `scp`, or from an off-server place by the Restore page) is given by its **path**, with its `.meta.json` beside it; it can restore the core set only, and its files get the owners of this installation.

#### Put back one file

For example, a website's `vhconf.conf` that was edited by mistake:

```bash
kiwipanel panel restore newest-daily --only /opt/kiwipanel/config/lsws/vhosts/example-com/vhconf.conf
```

No service is stopped. The command verifies the whole copy, shows the one file it will replace, asks you to type `restore`, keeps the current file for undo, and tells you how to apply it (`openlitespeed -t`, then reload). `--only` takes a file or a folder and can be repeated. It is also the only way to restore `meta`, `/etc/kiwipanel` or `ssl`.

#### Put back everything after a broken update

```bash
kiwipanel panel restore before-update
```

The command shows the copy's time, version and counts and the files it will replace, and asks you to type `restore`. Then it:

1. stops the panel, then the agent, and confirms they stopped;
2. keeps every file it will replace;
3. puts back the database, `data.key`, the configuration and the journals;
4. checks the restored database;
5. starts the agent, then the panel, and waits until the panel answers that it is ready;
6. decrypts one stored database password with the restored key, which proves the key matches the database.

If any step fails, it puts every file back as it was, starts the services again, and says so. `--yes` skips the typed confirmation.

A copy whose database schema is **newer** than the installed KiwiPanel is refused: update KiwiPanel first, or restore a copy made before the update. An older schema is fine; the panel migrates it at its next start.

The binaries are not in a copy. If an update left a broken `kiwipanel` binary, use `kiwipanel-agent state restore`, below: the updater installs and checks the agent first, so it is the likelier one to work.

#### Undo

```bash
kiwipanel panel restore undo
```

Puts back what the last restore replaced, exactly as it was; files that did not exist before are removed. The undo sets of the newest three restores are kept in `/var/lib/kiwipanel/backups/panel/`.

#### When the `kiwipanel` command itself is broken

There is a tool for every way the server can be broken. Use the first one that runs:

| Level | When | Command |
|---|---|---|
| 1 | Normally | `kiwipanel panel restore <copy>` |
| 2 | The `kiwipanel` binary is broken, for example after a failed update | `kiwipanel-agent state restore <copy>`, the same restore built into the agent |
| 3 | Neither binary runs | `kiwi restore <copy>`, the same steps in bash, for copies on this server; `kiwi backup list`, `kiwi backup check <copy>`, `kiwi restore undo` |
| 4 | Not even `kiwi` runs | The manual steps in `README-RESTORE.txt` inside every copy |
| 5 | The operating system is broken but the disk survived | Reinstall the OS, run the installer, then level 1 |

Every level performs the same steps in the same order; levels 1 and 2 check the most. Level 4 needs only `tar`, `zstd` or `gzip`, `sha256sum`, `cp` and `systemctl`, and covers putting everything back if a step fails:

```bash
tar -xOf /var/lib/kiwipanel/backups/panel/<copy> README-RESTORE.txt | less
```

::: tip Pasting the manual steps
Paste them as written: they type `\cp`, not `cp`. Root's shell on most servers turns `cp` into `cp -i`, which stops to ask before every overwrite and takes the next pasted line as its answer.
:::

#### If the server lost power during a restore

Nothing to do by hand. Both services run `kiwipanel-agent state recover` before they start: an interrupted restore is rolled back to the state before it, so a service never starts on a half-restored panel. While an update is running the rollback waits and both services stay stopped. If the rollback cannot finish, the services stay stopped and the journal says why; `kiwipanel panel restore undo` finishes it once the cause is fixed.

#### The log

Every `check`, `restore`, `undo`, `backup` and `recover` appends one line to `/var/log/kiwipanel/state-restore.log`: the time, the level, the command, the copy, the stage and the result, never contents or secrets. It is separate from the panel's own activity log, which a restore replaces.

## Free space

Every backup and restore checks the free space it needs **before** it changes anything, on each filesystem it writes to. It always leaves a reserve of 1 GB or 5 % of the filesystem, whichever is larger. When there is not enough room it refuses with the figures, for example "need 4.2 GB, have 3.1 GB", and says that nothing was changed.

To free space, delete backups you no longer need: on the website's **Backups** tab, in a database's **Restore…** dialog, on **MariaDB → Backups**, or the **Leftovers** on the Backups page.

## Where backups are stored

| Path | Contents |
|---|---|
| `/var/lib/kiwipanel/backups/websites/<website id>/` | Website archives, each with a `.meta.json` |
| `/var/lib/kiwipanel/backups/mariadb/` | Database backups, each `.sql` with a `.json` sidecar |
| `/var/lib/kiwipanel/backups/panel/` | KiwiPanel's own copies, each with a `.meta.json` |

All three belong to root. Delete backups through the panel rather than by hand, so the lists and the Backups page stay accurate.

## Troubleshooting

| You see | Meaning | What to do |
|---|---|---|
| A restore or backup refused for space | The free-space check found too little room; nothing was changed | Delete old backups, or make room on that filesystem |
| A website restore ends **Partial** | The files were restored, but one or more database dumps could not be brought back to the Database tab | Read the reason in the history; restore those databases from another backup |
| A database restore refused as too large | The estimate exceeds the longest restore allowed | Raise the limit on **MariaDB → Backups**, or restore a smaller backup |
| Scheduled website backups in **Needs attention** | The last two scheduled runs failed | Open the website's Backups tab and read the error on the failed runs |
| The off-server headline is not green | Copies are failing, or a copy failed its check | Open the place's details; **Test connection** shows what the place answers |
| `kiwipanel panel restore` refuses: "an update or another restore is running" | The update lock is held | Wait for the update to finish, then try again |
| `kiwipanel panel restore` refuses a copy with a newer schema | The copy was made by a newer KiwiPanel | Update KiwiPanel first, or restore a copy made before the update |

## Command reference

| Command | Does |
|---|---|
| `kiwipanel panel backup` | Make a copy of KiwiPanel's state now |
| `kiwipanel panel backup list` | List KiwiPanel's copies |
| `kiwipanel panel backup show <copy>` | Everything about one copy, every file in it |
| `kiwipanel panel backup check <copy>` | Verify a copy without changing anything |
| `kiwipanel panel restore <copy> [--only <path>] [--yes]` | Restore the core set, or only the given paths |
| `kiwipanel panel restore undo` | Undo the last restore |
| `kiwipanel-agent state …` | The same commands, when the `kiwipanel` binary is broken |
| `kiwi backup list`, `kiwi backup check <copy>` | The same in bash |
| `kiwi restore <copy> [--only <path>] [--yes]`, `kiwi restore undo` | The restore in bash, for copies on this server |

## Related

- [Recovering Off-Server Copies](../features/restore-off-server)
