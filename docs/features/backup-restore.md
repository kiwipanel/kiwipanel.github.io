---
title: Backups and Restore
description: Back up and restore websites, their databases and KiwiPanel itself, from the panel or the command line.
---

# Backups and Restore

KiwiPanel keeps three kinds of backup on the server. Each has its own place to restore from, and each restore checks free space and keeps a way back before it changes anything.

| Kind | What it holds | Made by | Restored from |
|---|---|---|---|
| **Website backups** | the website's files, and with a full backup its databases | **Back up now** or a schedule, on the website's **Backups** tab | the same tab |
| **Database backups** | one MariaDB database | the website's **Database** tab, a schedule, an import, and every restore (a safety copy) | the website's **Database** tab, or `/mariadb/backups` for administrators |
| **KiwiPanel itself** | the panel's database, its encryption key, its configuration and journals | the server, daily and before every update; **Back up now** on `/backups` | the command line: `kiwipanel panel restore` |

::: info Backups stay on this server
Every backup is stored on the same server, under `/var/lib/kiwipanel/backups/`. A backup protects against mistakes, broken updates and damaged files, not against losing the server itself. Off-server copies are planned; until then, copy what matters elsewhere yourself.
:::

## The Backups page

Administrators open **Backups** in the sidebar (`/backups`) for the whole server at a glance:

- **Needs attention**: websites whose scheduled backups failed, websites with no backup in 7 days and no schedule, leftovers over 1 GB, and low backup space.
- **Storage**: free, usable and reserved space on each filesystem that holds backups, and how much each kind of backup takes.
- **Websites**: each website's last backup, its schedule, and its archives and database backups, with links. Search by website or owner.
- **Recent activity**: backups and restores across all websites.
- **KiwiPanel itself**: the copies of the panel's own state, with the restore command beside each one.
- **Leftovers**: backups of websites that no longer exist, and archives no website lists, each with **Delete**.

The page itself only reads and deletes leftovers. Every other action is on the website's own tabs.

## Website backups

Open the website, then its **Backups** tab. The website's owner and administrators can use it.

### What a backup holds

| Backup type | Contents |
|---|---|
| **Full** (recommended) | the website's files and each of its databases |
| **Files only** | the website's files |

In a full backup each database is dumped on its own, before the files, so files and databases are close in time but are not one snapshot taken at the same instant.

Left out of every backup: logs, temporary files, `.ssh` and caches. Anything mounted inside the website, such as a network share, is never copied, overwritten or deleted by a backup or a restore.

Archives are `tar.zst` files (`tar.gz` on a server without `zstd`), named with the website's number, the time in UTC and the type, for example `backup_8_20261023_020000_full.tar.zst`.

### Back up now

Click **Create Backup**, choose the type, and confirm. The backup runs in the background at low disk and CPU priority, and the history shows its progress. A backup you make by hand is kept until you delete it.

### Automatic backups

Click **Configure Automatic Backups**:

| Setting | Choices |
|---|---|
| Frequency | daily, weekly or monthly |
| Backup time | in the server's time zone; choose off-peak hours |
| Scheduled backups to keep | 1 to 365 |
| Backup type | full or files only |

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
3. Sets a copy of the current website aside, so a failure part-way can be put right.
4. Puts the files back with the modes they had in the archive. What the backup left out, such as logs, stays as it is.
5. Brings each database dump in the archive back to the website's **Database** tab as a manual database backup.

::: warning A website restore never changes a database
Step 5 only makes the databases available to restore. Open the **Database** tab and restore each database from its backup. That restore keeps a safety copy and has an **Undo**, see [Restore a database](#restore-a-database).
:::

A restore that could not bring back every database dump ends as **Partial**, with the reason. The files are restored in either case.

### Delete

**Delete** removes the archive from the server. Deleting the website itself is covered under [Deleting a website](#deleting-a-website).

## Database backups

Each of a website's databases has its backups on the website's **Database** tab: **Restore…** opens the list. Administrators see every MariaDB backup on the server at `/mariadb/backups`, with filters by kind and a search.

### The kinds

| Kind | Made when | Kept |
|---|---|---|
| **Manual** | you back up a database by hand, or a website restore brings a dump back | until you delete it |
| **Scheduled** | a database's schedule runs | the schedule's number to keep |
| **Imported** | an administrator imports a `.sql` or `.sql.gz` made elsewhere | until you delete it |
| **Safety** | automatically, before every database restore and every Undo | the newest 3 and anything younger than 7 days |
| **Before delete** | automatically, when a website is deleted | until an administrator deletes it |

Administrators can delete manual, scheduled and imported backups in the **Restore…** dialog. Safety and before-delete copies cannot be deleted there, because they are how a restore or a website delete is undone.

### Restore a database

Open the **Database** tab, click **Restore…** on the database, pick a backup and confirm. The restore:

1. Estimates how long it will take from this server's measured speeds, and refuses a restore longer than the **longest restore allowed** (6 hours by default; administrators set 6, 12, 24 or 48 hours on `/mariadb/backups`).
2. Checks free space for the safety copy and the restore.
3. Makes a **safety** copy of the database as it is now.
4. Disconnects the database's sessions, clears it and loads the backup.
5. Checks the result.

**Undo** puts back the database as it was before the last restore that changed it, from that restore's safety copy, and makes a safety copy of its own first.

::: details Restores by a website's owner
An administrator decides on `/mariadb/backups` whether owners may restore their own databases. When allowed, an owner may restore their own website's manual, scheduled and imported backups (never a safety copy, and never another website's backup), at most 5 times per database in 24 hours, and may Undo only a restore they started. An owner's restore always runs as the website's own MariaDB user, never as root.
:::

### Import a database from elsewhere

Administrators can import a dump made on another server: upload it in the import dialog, up to the size the longest restore allowed permits. The panel checks it and adds it as an **imported** backup, which you then restore into the database like any other backup. An imported dump is always loaded as the website's own MariaDB user.

## Deleting a website

Deleting a website always makes a **before delete** copy of each of its databases first, so the delete can be undone.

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
| the panel database | yes |
| `data.key`, which decrypts every stored database password, and the CSRF key | yes |
| the journals: which website owns which database | yes |
| `/opt/kiwipanel/config`: `kiwipanel.toml` and the OpenLiteSpeed files KiwiPanel writes | yes |
| `/opt/kiwipanel/meta`, `/etc/kiwipanel` (the MariaDB root password), `/opt/kiwipanel/ssl`, and OpenLiteSpeed's `httpd_config.conf` and the PHP security files for reference | only on request, with `--only` |
| `README-RESTORE.txt` with the manual steps, and `SHA256SUMS` | never, they are not live files |

Not in a copy: the KiwiPanel binaries, websites' files and databases, the backups themselves, and logs.

::: danger A copy holds every secret on the server
`data.key` sits next to the database it decrypts, and `/etc/kiwipanel/secrets.env` holds the MariaDB root password. That is why the panel never offers a copy for download. If you copy one off the server, do it as root over SSH and keep it as carefully as the server itself.
:::

### Which copies are kept

| Group | Kept |
|---|---|
| **Automatic** (daily, before an update) | the newest 7, plus the newest of each of the last 7 days and of each of the last 4 weeks, in the server's time |
| **Back up now** | the newest 7 |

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

A copy is named by its name in the list, by any unique start of that name (`20261022T01`), or by `newest`, `newest-daily` or `before-update`, never by a row number. A copy brought back from elsewhere, for example with `scp`, is given by its **path**, with its `.meta.json` beside it; it can restore the core set only, and its files get the owners of this installation.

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

::: warning What a restore forgets
Websites, databases and settings created after the copy are unknown to the panel afterwards. Their files and MariaDB databases stay on the server.
:::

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
| 1 | normally | `kiwipanel panel restore <copy>` |
| 2 | the `kiwipanel` binary is broken, for example after a failed update | `kiwipanel-agent state restore <copy>`, the same restore built into the agent |
| 3 | neither binary runs | `kiwi restore <copy>`, the same steps in bash, for copies on this server; `kiwi backup list`, `kiwi backup check <copy>`, `kiwi restore undo` |
| 4 | not even `kiwi` runs | the manual steps in `README-RESTORE.txt` inside every copy |
| 5 | the operating system is broken but the disk survived | reinstall the OS, run the installer, then level 1 |

Every level performs the same steps in the same order; levels 1 and 2 check the most. Level 4 needs only `tar`, `zstd` or `gzip`, `sha256sum`, `cp` and `systemctl`, and covers putting everything back if a step fails:

```bash
tar -xOf /var/lib/kiwipanel/backups/panel/<copy> README-RESTORE.txt | less
```

::: tip Pasting the manual steps
Paste them as written: they type `\cp`, not `cp`. Root's shell on most servers turns `cp` into `cp -i`, which stops to ask before every overwrite and takes the next pasted line as its answer.
:::

#### If the server lost power during a restore

Nothing to do by hand. Both services run `kiwipanel-agent state recover` before they start: an interrupted restore is rolled back to the state before it, so a service never starts on a half-restored panel. While an update is running the rollback waits and both services stay stopped; if the rollback cannot finish, the services stay stopped and the journal says why, and `kiwipanel panel restore undo` finishes it once the cause is fixed.

#### The log

Every `check`, `restore`, `undo`, `backup` and `recover` appends one line to `/var/log/kiwipanel/state-restore.log`: the time, the level, the command, the copy, the stage and the result, never contents or secrets. It is separate from the panel's own activity log, which a restore replaces.

## Free space

Every backup and restore checks the free space it needs **before** it changes anything, on each filesystem it writes to. It always leaves a reserve of 1 GB or 5 % of the filesystem, whichever is larger. When there is not enough room it refuses with the figures, for example "need 4.2 GB, have 3.1 GB", and says that nothing was changed.

To free space, delete backups you no longer need: on the website's **Backups** tab, in a database's **Restore…** dialog, on `/mariadb/backups`, or the **Leftovers** on the Backups page.

## Where backups are stored

| Path | Contents |
|---|---|
| `/var/lib/kiwipanel/backups/websites/<website id>/` | website archives, each with a `.meta.json` |
| `/var/lib/kiwipanel/backups/mariadb/` | database backups, each `.sql` with a `.json` sidecar |
| `/var/lib/kiwipanel/backups/panel/` | KiwiPanel's own copies, each with a `.meta.json` |

All three belong to root. Delete backups through the panel rather than by hand, so the lists and the Backups page stay accurate.

## Troubleshooting

| You see | Meaning | What to do |
|---|---|---|
| a restore or backup refused for space | the free-space check found too little room; nothing was changed | delete old backups, or make room on that filesystem |
| a website restore ends **Partial** | the files were restored, but one or more database dumps could not be brought back to the Database tab | read the reason in the history; restore those databases from another backup |
| a database restore refused as too large | the estimate exceeds the longest restore allowed | raise the limit on `/mariadb/backups`, or restore a smaller backup |
| scheduled website backups in **Needs attention** | the last two scheduled runs failed | open the website's Backups tab and read the error on the failed runs |
| `kiwipanel panel restore` refuses: "an update or another restore is running" | the update lock is held | wait for the update to finish, then try again |
| `kiwipanel panel restore` refuses a copy with a newer schema | the copy was made by a newer KiwiPanel | update KiwiPanel first, or restore a copy made before the update |

## Command reference

| Command | Does |
|---|---|
| `kiwipanel panel backup` | make a copy of KiwiPanel's state now |
| `kiwipanel panel backup list` | list KiwiPanel's copies |
| `kiwipanel panel backup show <copy>` | everything about one copy, every file in it |
| `kiwipanel panel backup check <copy>` | verify a copy without changing anything |
| `kiwipanel panel restore <copy> [--only <path>] [--yes]` | restore the core set, or only the given paths |
| `kiwipanel panel restore undo` | undo the last restore |
| `kiwipanel-agent state …` | the same commands, when the `kiwipanel` binary is broken |
| `kiwi backup list`, `kiwi backup check <copy>` | the same in bash |
| `kiwi restore <copy> [--only <path>] [--yes]`, `kiwi restore undo` | the restore in bash, for copies on this server |
