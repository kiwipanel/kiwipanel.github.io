---
title: Recovering Off-Server Copies
description: Read, check and restore your encrypted off-server copies on any computer after losing the server, with only rclone and the recovery sheet. What to keep ready, what to watch, and the steps.
---

# Recovering Off-Server Copies

When off-server copies are on, every website backup, database backup and KiwiPanel copy is also kept, **encrypted**, at your places: an S3-compatible bucket, an SFTP folder or Dropbox. This page brings them back on **any computer**, with **nothing from the server**: no KiwiPanel, no database, no key file from the server.

::: tip The server still runs? Use the Restore page instead
If the server is fine and you only need an older copy back (a website, one database, KiwiPanel itself), open **Backups → Restore** in KiwiPanel: choose the website and the place, **Check**, then **Restore**. KiwiPanel brings the copy back, checks it, and restores it with the usual safety copies and undo. See [Backups and Restore](./backup-restore.md#the-restore-page).

This page is for when the server is gone.
:::

## What you need

| | Where it comes from |
|---|---|
| **The recovery sheet** | Shown when copies were turned on. While the server still runs: **Backups → Off-server copies → Show recovery sheet**. It holds the encryption key and the place's settings. |
| **Access to the place** | A new **read-only** access key for a bucket, your own login for an SFTP folder, or a Dropbox sign-in on the computer you recover on. The sheet holds no provider key on purpose. |
| **rclone** | The version named on the sheet, or any newer one. |

## Things to pay attention to

### Keep the sheet away from the server, today

Without the sheet the copies cannot be decrypted, by you or by anyone. With the sheet and access to the place, anyone can read them. Keep it in a password manager or on paper, **never only on the server**: if the server is lost, a sheet stored there is lost with it.

Do this check now, while the server runs: open the sheet, and confirm you can find it again without the server.

### Use a key that can only read

For recovery, make a **new** key that can read and list, nothing more. A key that can write or delete could damage the very copies you are trying to save. [Step 8](#8-check-the-key-is-read-only) checks it.

### File names are visible to your provider

The **contents** of every copy are encrypted. The **names** are not: your provider can see the folder layout, website numbers, database names and the times of each backup. Only the files themselves end in `.bin`.

### What is at the place, and what is not

- **Website archives** and **database backups** (manual, scheduled, imported and before-delete). **Safety copies** are never copied off the server.
- **KiwiPanel's own copies**, only while encryption is on.
- Copies are made after every backup and every hour, so the newest backup can be up to an hour from reaching the place.
- With the default retention, copies older than **30 days** were deleted at the place, except the newest of each website and database.

### A new server writes to a new folder

Each server has its own folder at the place, `srv-…`, named on the sheet. A rebuilt server gets a **new** folder, and its retention never touches the old one. The old server's copies stay until you delete them yourself. The new server's Restore page reads only its own folder, so the old server's copies are read with rclone, as below.

### Restoring KiwiPanel's own copy is not how you rebuild

A KiwiPanel copy holds the panel's records and secrets. It does **not** hold the websites' Linux users, files or databases. Restoring it on a fresh server brings back records of websites that are not there. To rebuild, recreate the websites and restore their files and databases, as in [step 7](#7-rebuild-the-websites). Keep the KiwiPanel copy: you can read single files from it, such as an old setting.

## Things you do not have to worry about

| | |
|---|---|
| **The provider reading your data** | Every file is encrypted before it leaves the server; the provider stores only `.bin` files it cannot read. |
| **A copy changed at the place** | Decryption is authenticated: a changed byte refuses to decrypt. The sidecar's SHA-256 then proves the file is the one the server made ([step 6](#6-check-every-file-against-its-sidecar)). |
| **Needing anything from the old server** | The sheet, access to the place and rclone are enough. |
| **The rclone version** | Any version from the sheet's onwards reads the same format. |
| **Leaving the key in your shell history** | The steps below read it with `read -rs`, keep it for one terminal only, and never put it on a command line. |

## 1. Install rclone

```bash
brew install rclone          # macOS
rclone version               # the sheet names the version KiwiPanel tested; newer ones read the same format
```

On Linux, take the release from <https://rclone.org/downloads/>.

## 2. Make a read-only access key

At your provider, make a new key for the bucket named on the sheet, with **read and list** permission only. On Cloudflare R2: **R2 → Manage R2 API tokens → Create API token → Object Read only → Apply to specific buckets only →** that bucket. Keep its page open: it shows the Access Key ID and the Secret Access Key once.

::: tip Copies in an SFTP folder (a Hetzner Storage Box, your own server)
Use **your own login** to that SFTP user: your own SSH key (its public key added to the user; on a Storage Box with `install-ssh-key`) or the user's password. The server's own SSH key is not on the sheet and is lost with the server. Then follow step 3, and in step 4 use the SFTP lines. The sheet's `host_keys` line makes rclone refuse any server that does not present the key you confirmed; it needs the rclone version on the sheet or newer, as older ones ignore it.
:::

::: tip Copies in Dropbox
Sign in on the computer you recover on with `rclone authorize "dropbox"`, and in step 4 use the Dropbox line. The server's token is not on the sheet.

**Without rclone's Dropbox app**, if it ever stops working: on dropbox.com, download the folder named on the sheet's `remote = kiwi:…` line (dropbox.com zips a folder only below 250 GB and 10 000 files; for more, let the Dropbox desktop app sync it). Unzip it, and change the sheet's `[kiwicrypt]` line to `remote = /full/path/to/that/unzipped/folder`. The `[kiwi]` section is then not needed, and every step below works the same on the local folder.
:::

## 3. Save the sheet's settings

Copy the lines from `[kiwi]` to the `password2 = …` line of the sheet into a file in an empty folder:

```bash
mkdir -p ~/kiwi-recovery && cd ~/kiwi-recovery
nano kiwi-recovery.conf      # paste the [kiwi] and [kiwicrypt] sections from the sheet
```

## 4. Give rclone access without leaving it in the shell's history

For a **bucket**:

```bash
read -rs -p "access key ID: " RCLONE_CONFIG_KIWI_ACCESS_KEY_ID; echo
read -rs -p "secret access key: " RCLONE_CONFIG_KIWI_SECRET_ACCESS_KEY; echo
export RCLONE_CONFIG_KIWI_ACCESS_KEY_ID RCLONE_CONFIG_KIWI_SECRET_ACCESS_KEY
```

For an **SFTP** folder, your own key, or the password obscured:

```bash
export RCLONE_CONFIG_KIWI_KEY_FILE=~/.ssh/id_ed25519
# or, with the user's password:
read -rs -p "password: " P; echo
export RCLONE_CONFIG_KIWI_PASS="$(printf %s "$P" | rclone obscure -)"; unset P
```

For **Dropbox**, paste the JSON that `rclone authorize "dropbox"` printed:

```bash
read -rs -p "token: " RCLONE_CONFIG_KIWI_TOKEN; echo; export RCLONE_CONFIG_KIWI_TOKEN
```

`read -rs` neither shows nor records what you type, and `export` keeps it for this terminal only. `printf` is a shell builtin, so a password never appears in the process list. Close the terminal when you are done.

## 5. List and copy back

`SRV` is the server's folder named on the sheet (`srv-…`):

```bash
SRV=srv-xxxxxxxxxx
rclone --config kiwi-recovery.conf lsf -R "kiwicrypt:$SRV/"
```

| Under `srv-…/` | What it is |
|---|---|
| `websites/<website id>/backup_<id>_<time>_<scope>.tar.zst` and `.meta.json` | A website backup |
| `mariadb/websites/<website id>/<database>/<time>_backup-<id>.sql.gz` and `.json` | A website's database backup, gzipped |
| `mariadb/server/<all or set-…>/…` | Server-level database backups |
| `panel/panel-<time>.tar.zst` and `.meta.json` | KiwiPanel's own state: its database, its key, every password |
| `server.json` | Which server this folder belongs to |

Always read through `kiwicrypt:`. Seen without it, every file ends in `.bin`: that is the encrypted form.

Copy back what you need, each file **with its sidecar**:

```bash
rclone --config kiwi-recovery.conf copy "kiwicrypt:$SRV/websites/8/" ./websites/8/
rclone --config kiwi-recovery.conf copy "kiwicrypt:$SRV/mariadb/websites/8/" ./mariadb/websites/8/
rclone --config kiwi-recovery.conf copy "kiwicrypt:$SRV/panel/" ./panel/
```

## 6. Check every file against its sidecar

```bash
# a website archive or a KiwiPanel copy: its sha256 against the .meta.json
f=websites/8/backup_8_20261023_020000_full.tar.zst
python3 -c 'import json,sys;print(json.load(open(sys.argv[1]))["sha256"])' "$f.meta.json"; shasum -a 256 "$f" | cut -d" " -f1

# a database backup: the gunzipped dump's sha256 against the .json's checksum
d=mariadb/websites/8/shop_db/20261023T020000Z_backup-xxxx
python3 -c 'import json,sys;print(json.load(open(sys.argv[1]))["checksum"])' "$d.json"; gunzip -c "$d.sql.gz" | shasum -a 256 | cut -d" " -f1
```

Each pair of lines prints the same hash twice. A database's checksum is of the plain SQL, so it is compared with the gunzipped dump.

## 7. Rebuild the websites

::: info A guided move is planned
A **Move from another server** flow, which brings the old server's copies back and rebuilds every website from them, is planned but not built yet. Until it ships, these manual steps are the way.
:::

On the new server, for each website:

1. **Install KiwiPanel**, then **create the website again** with the same domain, under the same owner if you can, and the same type.

2. **Put the files back.** A website archive holds `files/`, a copy of the website's folder (with `public_html/` inside), and for a full backup `databases/` with each dump. Unpack it on the server, then copy `public_html` into the new website's folder and give the files to the website's user:

   ```bash
   mkdir -p /root/restore-8 && tar --zstd -xf backup_8_20261023_020000_full.tar.zst -C /root/restore-8
   W=/home/<owner>/<website user>      # shown on the new website's page
   rsync -a /root/restore-8/files/public_html/ "$W/public_html/"
   chown -R "$(stat -c '%U:%G' "$W/public_html")" "$W/public_html"
   ```

   The `chown` line gives every file the owner and group the new `public_html` already has. A `.tar.gz` archive unpacks with `tar -xzf` instead. For a static site with another document folder, copy that folder instead of `public_html`.

3. **Bring each database back.** On the website's **Database** tab:
   - **Create** the database. Type the password the restored site expects (for WordPress, `DB_PASSWORD` in `wp-config.php`), so the site connects without edits. If the database's name differs from the one in the configuration file, update the file.
   - **Import** the dump: the `.sql.gz` file from the place (or the `.sql` from the archive's `databases/` folder). It is added as an **imported** backup.
   - **Restore** the database from that imported backup.

4. **Issue the certificate** on the **SSL** tab once the domain's DNS points at the new server.

::: warning Restore KiwiPanel's own copy only on the server it came from
`kiwipanel panel restore /path/to/panel-….tar.zst` (with its `.meta.json` beside it) is for a server whose websites are still there, for example when the disk survived and the operating system was reinstalled. See [KiwiPanel itself](./backup_restore.md#kiwipanel-itself).
:::

## 8. Check the key is read-only

```bash
echo test | rclone --config kiwi-recovery.conf rcat "kiwicrypt:$SRV/recovery-key-test.txt"; echo "write: $? (must not be 0)"
```

The write must be refused. If it succeeds (`write: 0`), the key can change the place: remove the test file with it, then replace the key at the provider with a read-only one:

```bash
rclone --config kiwi-recovery.conf deletefile "kiwicrypt:$SRV/recovery-key-test.txt"
```

A delete is never tested on a real copy: a key allowed to delete would delete it. Check at the provider that the key's permission is **read** (Object Read only, or the provider's equivalent).

## Related

- [Backups and Restore](./backup-restore.md)
