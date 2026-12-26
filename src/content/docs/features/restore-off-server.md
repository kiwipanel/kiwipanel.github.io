---
title: "Recovering Off-Server Copies"
description: "Open, check and restore your encrypted off-server copies on any computer, with the backup key file, your login to the place, and standard tools (age, rclone, OpenSSL). What to keep, how copies are laid out, and how to bring one back while the server still runs."
lastUpdated: 2026-12-14
---

When off-server copies are on, every website backup, database backup and KiwiPanel copy is also kept at your places: an S3-compatible bucket, an SFTP folder, or a folder in Dropbox, pCloud, Koofr, Box or Google Drive. Each copy is encrypted with [age](https://age-encryption.org) to your **backup decryption key** before it leaves the server.

This page opens those copies on **any computer**, with **nothing from the server**: no KiwiPanel, no database, no file from the server. If the server still runs, [bring the copy back from the panel](#bring-a-copy-back-while-the-server-still-runs) instead.

:::note[Box]
Box as a place is there since v0.9.52.
:::

## What you need

| | Where it comes from |
|---|---|
| **The backup key file** | The file you downloaded when the key was confirmed on **Backups › Off-server copies**, or after a key change. The installer showed the key itself at the end of the install. The server keeps only the key's public half, never the key. |
| **Access to the place** | A new **read-only** access key for a bucket, your own login for an SFTP folder, a new sign-in for Dropbox, pCloud or Box, a new app password for Koofr, or your own sign-in at drive.google.com for Google Drive. The key file holds no login on purpose. |
| **The place's details** | The provider, endpoint, region, bucket and folder (or host, port, user and folder for SFTP). Edit the place on **Backups › Off-server copies** to see them; for SFTP the edit form also shows the host key's fingerprint. Note them beside the key file while the server runs. |
| **The server's folder** | Each server writes into a folder of its own at the place, `srv-` followed by 10 characters. It is shown under **Details** on the off-server page (**Server**). If you no longer have it, list the place's folder in [step 4](#4-list-and-download): the folder holding `server.json`, `websites/` and `mariadb/` is it. |
| **Tools** | `age`, `zstd`, OpenSSL 3, Python 3, and rclone (or your provider's own tool or website to download files). |

## Things to pay attention to

### Keep the key file away from the server, today

Without the backup decryption key the copies cannot be opened by anyone: not you, not KiwiPanel, not your storage provider. With the key and access to the place, anyone can open them. Keep the key file in a password manager and one printed copy, **never only on the server**.

While the server runs, check you still have the right file: **Backups › Off-server copies → ⋯ → Check my backup decryption key**, then choose the key file. It tells you whether that key is this server's, and restores nothing. As root on the server, `kiwipanel offsite backup-key --check <key file>` does the same.

### Which key opens which copy

Each copy opens only with the key it was made for. After a **key change**, copies made before it still need the **old** key.

- The Restore page names the key a copy needs by the last characters of its public key ("key …dmlv8v"). Each copy's sidecar names the public key in full (`recipient`, [step 5](#5-check-each-sidecar-and-copy)). A downloaded key file is named after the same characters: `kiwipanel-backup-key-<last 6>.txt`.
- **Keep every old key file while copies made with it exist.** With KiwiPanel's default retention, copies older than 30 days are deleted at the place, but the newest of each website and database is always kept, so an old key file may be needed long after a change.
- If you changed the key because it **may have leaked**, the old copies stay readable with the old key until they are deleted. Delete them at the provider if that matters.
- If you changed the key because it was **lost**, the old copies can never be opened. Make a fresh copy with **Copy now** after the change.

### Use an access key that can only read

For recovery, make a **new** access key that can read and list, nothing more. A key that can write or delete could damage the very copies you are trying to save. [Step 8](#8-check-the-access-key-is-read-only) checks it.

### File names are visible to your provider

The **contents** of every copy are encrypted. The **names** are not: your provider sees the folder layout, website numbers, database names and the time of each backup. The sidecars beside each copy can be read too: sizes, checksums, and the names of a website's databases. A KiwiPanel copy's full file list is encrypted.

### What is at the place, and what is not

- **Website archives** and **database backups** (manual, scheduled, imported and before-delete). **Safety copies** are never copied off the server.
- **KiwiPanel's own copies**, only while encryption is on: they hold every password of the panel.
- Nothing is copied to any place until a backup decryption key is confirmed on the server.
- Copies are made after every backup and every hour, so the newest backup can be up to an hour from reaching the place.
- Copies made **after encryption was turned off** are plain files; their sidecars still carry the check of step 5.
- Copies made **before the server had a backup decryption key** are plain, with plain sidecars. They cannot be proven to be the server's: the Restore page marks them "made before encryption" and does not bring them back.

### A new server writes to a new folder

A rebuilt or new server gets a **new** `srv-…` folder, and its retention never touches the old one. The old server's copies stay until you delete them yourself. The new server's **Restore** page reads only its own folder; the old server's copies are read by **Migrate** (see [step 7](#7-restore)) or by hand, as below.

### Restoring KiwiPanel's own copy is not how you rebuild

A KiwiPanel copy holds the panel's records and secrets. It does **not** hold the websites' Linux users, files or databases. Restoring it on a fresh server brings back records of websites that are not there. To rebuild, bring the websites back as in [step 7](#7-restore). Keep the KiwiPanel copy: you can read single files from it, such as an old setting.

## How a copy is laid out at a place

Under the place's folder (`<bucket>/<folder>/` for a bucket, `<folder>/` for the others) each server has its folder, `srv-…`:

| Under `srv-…/` | What it is |
|---|---|
| `websites/<website id>/backup_<id>_<time>_<scope>.tar.zst.age` | A website backup, encrypted. `<scope>` is `full` or `files`. |
| `websites/<website id>/backup_<id>_<time>_<scope>.tar.zst.meta.json` | Its sidecar |
| `mariadb/websites/<website id>/<database>/<time>_backup-<id>.sql.gz.age` | A website's database backup: the SQL dump, gzipped, then encrypted |
| `mariadb/websites/<website id>/<database>/<time>_backup-<id>.json` | Its sidecar |
| `mariadb/server/<all or set-…>/…` | Server-level database backups, laid out the same way |
| `panel/panel-<time>.tar.zst.age` | KiwiPanel's own state: its database, its keys, every password |
| `panel/panel-<time>.tar.zst.meta.json` and `….meta.json.full.age` | Its sidecar, and its full file list, encrypted |
| `server.json` | Which server this folder belongs to |

A **differential** website backup has `_d<date>_<time>` before `.tar.zst`, for example `backup_8_20261025_020000_full_d20261023_020000.tar.zst.age`. It holds only what changed since its full backup, the archive of the same website made at the time after `_d`. It is never usable alone.

**A sidecar has two lines.** Line 1 is one line of JSON: the server's folder (`server_id`), the object it describes (`payload`), whether it is encrypted, the encrypted object's size and SHA-256 (`enc_size`, `enc_sha256`), the public key it was encrypted to (`recipient`), and the backup's own record (`sidecar`), which holds the SHA-256 of the plain file. Line 2 is `mac=<hex>`: a check of line 1 made with a key derived from your backup decryption key. A changed sidecar fails it.

## Things you do not have to worry about

| | |
|---|---|
| **The provider reading your data** | Every copy is encrypted before it leaves the server; the provider stores only files it cannot read. |
| **A copy changed at the place** | A changed sidecar fails its check, and the sidecar's checksums then prove the copy is the one the server made (step 5). age itself refuses a changed encrypted file. |
| **Needing anything from the old server** | The key file, access to the place and the tools above are enough. |
| **A special tool** | The key file is itself a key file for the standard `age` tool: every line but the key starts with `#`, which age skips. `age -d -i <key file> <copy>.age` opens a copy. |
| **Leaving secrets in your shell history** | The steps below read passwords and tokens with `read -rs`, and the backup decryption key from the key file, never from a command line. |

## 1. Install the tools

```bash
sudo apt install age zstd rclone python3      # Debian, Ubuntu
sudo dnf install age zstd rclone python3      # AlmaLinux, Rocky (age from EPEL)
brew install age zstd rclone openssl@3        # macOS
```

Step 5 needs **OpenSSL 3** for `openssl kdf`. On a Mac, the system `openssl` is LibreSSL: use Homebrew's, `$(brew --prefix openssl@3)/bin/openssl`.

Work in an empty folder, and put the key file there as `kit.txt`:

```bash
mkdir -p ~/kiwi-recovery && cd ~/kiwi-recovery
cp /path/to/kiwipanel-backup-key-xxxxxx.txt kit.txt && chmod 600 kit.txt
```

## 2. Get read-only access to the place

**A bucket.** At your provider, make a new access key for the bucket with **read and list** permission only. On Cloudflare R2: **R2 → Manage R2 API tokens → Create API token → Object Read only → Apply to specific buckets only →** that bucket. Keep its page open: it shows the Access Key ID and the Secret Access Key once.

**SFTP** (a Hetzner Storage Box, your own server). Use **your own login** to that SFTP user: your own SSH key, or the user's password. The server's own SSH key was on the server and is lost with it.

**Dropbox, pCloud or Box.** Sign in on the computer you recover on: `rclone authorize "dropbox"`, `rclone authorize "pcloud"` or `rclone authorize "box"`. A browser opens; sign in and allow rclone's access. rclone then prints a token starting with `{"access_token"`. For pCloud, also note your account's region (US or EU). For Box, make a new sign-in this way: do not reuse a token another program uses.

**Koofr.** Make a new app password at Koofr (**Preferences → Passwords**).

**Google Drive.** No rclone and no Google app of your own: sign in at [drive.google.com](https://drive.google.com) with the account that holds the copies. Open KiwiPanel's folder (`KiwiPanel` unless you named it otherwise), then the server's folder, select what you need, each copy with its sidecar, and **Download**. Drive packs several files or a folder into a zip, and may split a large download into several zips: unzip them all into one folder, keep the folder names (`websites/8/`, `mariadb/…`), and go on at [step 5](#5-check-each-sidecar-and-copy). Steps 3 and 4 are not needed.

**Without rclone.** For Dropbox, pCloud, Koofr and Box you can also download the server's folder from the provider's website, then go to step 4's table and work on the local files.

## 3. Give rclone access without a configuration file

`F` is the folder of the server's copies: `<bucket>/<folder>/srv-…` for a bucket, `<folder>/srv-…` for the others. The `rc` function runs rclone with the settings below and no configuration file.

For a **bucket** (here Cloudflare R2):

```bash
export RCLONE_CONFIG_KIWI_TYPE=s3 RCLONE_CONFIG_KIWI_PROVIDER=Cloudflare RCLONE_CONFIG_KIWI_ENV_AUTH=false
export RCLONE_CONFIG_KIWI_ENDPOINT=https://<account id>.r2.cloudflarestorage.com RCLONE_CONFIG_KIWI_REGION=auto
read -rs -p "access key ID: " RCLONE_CONFIG_KIWI_ACCESS_KEY_ID; echo
read -rs -p "secret access key: " RCLONE_CONFIG_KIWI_SECRET_ACCESS_KEY; echo
export RCLONE_CONFIG_KIWI_ACCESS_KEY_ID RCLONE_CONFIG_KIWI_SECRET_ACCESS_KEY
rc() { rclone --config /dev/null "$@"; }
F=<bucket>/<folder>/srv-xxxxxxxxxx
```

For another provider, use its endpoint and region, and this `PROVIDER` value:

| Provider | `RCLONE_CONFIG_KIWI_PROVIDER` |
|---|---|
| Cloudflare R2 | `Cloudflare` |
| Backblaze B2 | `Other` |
| Hetzner Object Storage | `Hetzner` |
| MEGA S4 | `Mega` |
| Amazon S3 | `AWS` (no endpoint; the region is required) |
| Wasabi | `Wasabi` |
| DigitalOcean Spaces | `DigitalOcean` |
| MinIO | `Minio` |
| Any other S3-compatible storage | `Other` |

For an **SFTP** folder, first pin the server's host key, so rclone talks only to the server you confirmed:

```bash
ssh-keyscan -p <port> <host> 2>/dev/null > known_hosts; ssh-keygen -lf known_hosts   # one line must show the fingerprint you noted
export RCLONE_CONFIG_KIWI_TYPE=sftp RCLONE_CONFIG_KIWI_HOST=<host> RCLONE_CONFIG_KIWI_PORT=<port> RCLONE_CONFIG_KIWI_USER=<user>
export RCLONE_CONFIG_KIWI_KNOWN_HOSTS_FILE="$PWD/known_hosts"
export RCLONE_CONFIG_KIWI_KEY_FILE=~/.ssh/id_ed25519
# or, with the user's password instead of a key:
read -rs -p "password: " P; echo
export RCLONE_CONFIG_KIWI_PASS="$(printf %s "$P" | rclone obscure -)"; unset P
rc() { rclone --config /dev/null "$@"; }
F=<folder>/srv-xxxxxxxxxx
```

For **Dropbox**, paste the token `rclone authorize "dropbox"` printed:

```bash
export RCLONE_CONFIG_KIWI_TYPE=dropbox
read -rs -p "token: " RCLONE_CONFIG_KIWI_TOKEN; echo; export RCLONE_CONFIG_KIWI_TOKEN
rc() { rclone --config /dev/null "$@"; }
F=<folder>/srv-xxxxxxxxxx
```

For **pCloud**, paste the token and give your account's host (`api.pcloud.com` for US, `eapi.pcloud.com` for EU):

```bash
export RCLONE_CONFIG_KIWI_TYPE=pcloud RCLONE_CONFIG_KIWI_HOSTNAME=eapi.pcloud.com
read -rs -p "token: " RCLONE_CONFIG_KIWI_TOKEN; echo; export RCLONE_CONFIG_KIWI_TOKEN
rc() { rclone --config /dev/null "$@"; }
F=<folder>/srv-xxxxxxxxxx
```

For **Koofr**, your email and the app password:

```bash
export RCLONE_CONFIG_KIWI_TYPE=koofr RCLONE_CONFIG_KIWI_PROVIDER=koofr RCLONE_CONFIG_KIWI_USER=<email>
read -rs -p "app password: " P; echo
export RCLONE_CONFIG_KIWI_PASSWORD="$(printf %s "$P" | rclone obscure -)"; unset P
rc() { rclone --config /dev/null "$@"; }
F=<folder>/srv-xxxxxxxxxx
```

For **Box**, the token is different: Box gives a new token each time rclone renews it and ends the old one, so rclone must be able to save it. Keep it in a small configuration file of its own:

```bash
umask 077
read -rs -p "token: " T; echo
printf '[kiwi]\ntype = box\ntoken = %s\n' "$T" > box.conf; unset T
rc() { rclone --config ~/kiwi-recovery/box.conf "$@"; }
F=<folder>/srv-xxxxxxxxxx
```

`read -rs` neither shows nor records what you type, and `export` keeps it for this terminal only. Close the terminal when you are done, and delete `box.conf` afterwards.

## 4. List and download

```bash
rc lsf -R "kiwi:$F/"
```

The names follow the [layout above](#how-a-copy-is-laid-out-at-a-place). Download what you need, each copy **with its sidecar**:

```bash
rc copy "kiwi:$F/websites/8/" ./websites/8/
rc copy "kiwi:$F/mariadb/websites/8/" ./mariadb/websites/8/
rc copy "kiwi:$F/panel/" ./panel/
```

## 5. Check each sidecar and copy

This derives the sidecars' check key from the key file with OpenSSL (HKDF-SHA256, label `kiwipanel-offsite-mac-v1`) and checks line 2 of every sidecar against line 1:

```bash
K=$(grep -m1 '^AGE-SECRET-KEY-1' kit.txt)
MACKEY=$(openssl kdf -keylen 32 -kdfopt digest:SHA256 \
  -kdfopt "hexkey:$(printf %s "$K" | od -An -v -tx1 | tr -d ' \n')" \
  -kdfopt "hexinfo:$(printf %s kiwipanel-offsite-mac-v1 | od -An -v -tx1 | tr -d ' \n')" HKDF | tr -d ':\n' | tr A-F a-f); unset K
for s in $(find . -name '*.meta.json' -o -name '*_backup-*.json'); do
  M=$(head -n 1 "$s" | tr -d '\n' | openssl dgst -sha256 -mac HMAC -macopt "hexkey:$MACKEY" -r | cut -d' ' -f1)
  [ "mac=$M" = "$(sed -n 2p "$s")" ] && echo "authentic: $s" || echo "NOT AUTHENTIC: $s"
done
```

Then check that each downloaded copy is the one its sidecar describes (its size and SHA-256):

```bash
for s in $(find . -name '*.meta.json' -o -name '*_backup-*.json'); do
  python3 - "$s" <<'PY'
import json, sys, hashlib, os
s = sys.argv[1]; d = json.loads(open(s).readline())
def same(path, size, sha):
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for b in iter(lambda: f.read(1 << 20), b""): h.update(b)
    return os.path.getsize(path) == size and h.hexdigest() == sha
p = os.path.join(os.path.dirname(s), os.path.basename(d["payload"]))
print(("matches: " if same(p, d["enc_size"], d["enc_sha256"]) else "DIFFERS: ") + p,
      "| server", d["server_id"], "| key …" + d["recipient"][-6:])
if d.get("full_sha256"):
    f = s + ".full.age"
    print(("matches: " if same(f, d["full_size"], d["full_sha256"]) else "DIFFERS: ") + f)
PY
done
```

Every line must say `authentic` and `matches`, and the server named must be the folder you downloaded from. If a sidecar fails with your key file after a key change, look at its `recipient`: it names the key the copy was made for, so use that key's file.

A sidecar of a copy made before the server had a backup decryption key is one plain JSON document with no `mac=` line: it shows as `NOT AUTHENTIC`, and nothing proves it is the server's.

## 6. Open each copy

```bash
# a website archive: decrypt, then compare with the sha256 in its sidecar
f=websites/8/backup_8_20261023_020000_full.tar.zst
age -d -i kit.txt -o "$f" "$f.age"
python3 -c 'import json,sys;print(json.loads(open(sys.argv[1]).readline())["sidecar"]["sha256"])' "$f.meta.json"; shasum -a 256 "$f" | cut -d" " -f1

# a database backup: decrypt and gunzip, then compare with its checksum (of the plain SQL)
d=mariadb/websites/8/shop_db/20261023T020000Z_backup-xxxx
age -d -i kit.txt "$d.sql.gz.age" | gunzip > "$d.sql"
python3 -c 'import json,sys;print(json.loads(open(sys.argv[1]).readline())["sidecar"]["checksum"])' "$d.json"; shasum -a 256 "$d.sql" | cut -d" " -f1

# a KiwiPanel copy: the archive, and its full sidecar beside it under the name the restore expects
p=panel/panel-20261023T020000Z.tar.zst
age -d -i kit.txt -o "$p" "$p.age"
age -d -i kit.txt -o "$p.meta.json" "$p.meta.json.full.age"
```

Each pair of hash lines prints the same hash twice. A copy that does not decrypt, or whose hash differs, is not the one the server made: use an older copy.

A copy made **after encryption was turned off** has no `.age` file: its sidecar's `payload` names the plain file, and only the hash comparison applies.

## 7. Restore

### A whole server, or one website: let the new server do it

On the new server, install KiwiPanel, then use **Migrate**. Both pages read the old server's folder at a place (one of this server's places, or one you type for the job, which is never saved) and need **the old server's backup key file**:

- **Migrate › Move a server here** brings the old server's owners, plans and websites. Only the root administrator can run it.
- **Migrate › Import a website** brings one website, as a new website of an owner you choose.

They create each website, put its files and databases back, and check the result. For Google Drive, add a Google Drive place on the new server signed in to the **same Google account**: it sees the old server's folder, because both were made by KiwiPanel's app. Nothing that already exists on the new server is changed. See [Move a server here](/migrate/move-server-here/) and [Import a website](/migrate/import-website/). While the old server still runs, a [direct move](/migrate/direct-move/) needs no place at all.

### A website by hand

1. **Create the website again** on the new server with the same domain, under the same owner if you can, and the same type.

2. **Put the files back.** A website archive holds `files/`, a copy of the website's folder (with `public_html/` inside), `site.json` (the website's settings), and for a full backup `databases/` with each dump. Unpack it on the server, copy `public_html` into the new website's folder, and give the files to the website's user:

   ```bash
   mkdir -p /root/restore-8 && tar --zstd -xf backup_8_20261023_020000_full.tar.zst -C /root/restore-8
   W=/home/<owner>/<website user>      # the folder that holds the new website's public_html
   rsync -a /root/restore-8/files/public_html/ "$W/public_html/"
   chown -R "$(stat -c '%U:%G' "$W/public_html")" "$W/public_html"
   ```

   The `chown` line gives every file the owner and group the new `public_html` already has. An older `.tar.gz` archive unpacks with `tar -xzf` instead. For a static site with another document folder, copy that folder instead of `public_html`.

   **A differential backup** needs its full backup. Download and check both, then unpack **the full first, then the differential, into the same empty folder, with GNU tar and `--listed-incremental=/dev/null`, as a normal user, never root.** This removes the files deleted between the two; a second extraction as root into one folder can be made to write outside it.

   ```bash
   mkdir -p ~/restore-8 && cd ~/restore-8
   tar --zstd --listed-incremental=/dev/null -xf ../backup_8_20261023_020000_full.tar.zst
   tar --zstd --listed-incremental=/dev/null -xf ../backup_8_20261025_020000_full_d20261023_020000.tar.zst
   ```

   macOS's own tar does not remove deleted files: on a Mac use GNU tar (`brew install gnu-tar`, then `gtar` in place of `tar`).

3. **Bring each database back**, on the website's **Database** tab:
   - **Create** the database. Type the password the restored site expects (for WordPress, `DB_PASSWORD` in `wp-config.php`), so the site connects without edits. A website database's password can only be chosen when it is created. If the database's name differs from the one in the site's configuration, update the configuration.
   - **Import** the dump (administrators): the `.sql` file from step 6, or the `.sql.gz`, or the dump from the archive's `databases/` folder. It is added as an **imported** backup.
   - **Restore** the database from that imported backup. An imported dump is always loaded as the website's own MariaDB user.

4. **Issue the certificate** on the **SSL** tab once the domain's DNS points at the new server.

5. **Set up off-server copies** on the new server. To keep one key for both servers, give the old key file instead of the key made at install: **This server replaces another one?** on the off-server page (the root administrator, with the rescue token), or as root `kiwipanel offsite backup-key --use <key file>`.

### A database dump alone

Steps 3 above: create the database if it does not exist, import the dump, restore it.

### KiwiPanel's own copy

:::caution[Only on the server it came from]
Restore a KiwiPanel copy only on a server whose websites are still there, for example when the disk survived and the operating system was reinstalled.
:::

Put the archive and its `.meta.json` from step 6 side by side on the server, keep their names, and run as root:

```bash
kiwipanel panel restore /root/panel-20261023T020000Z.tar.zst
```

A copy given by its path restores the core set only (the panel's database, its keys, its configuration and journals), and its files get the owners of this installation. See [KiwiPanel itself](/features/backup-restore/#restore-kiwipanel).

## 8. Check the access key is read-only

```bash
echo test | rc rcat "kiwi:$F/backup-key-test.txt"; echo "write: $? (must not be 0)"
```

The write must be refused. If it succeeds (`write: 0`), the access key can change the place: remove the test file with it, then replace the key at the provider with a read-only one:

```bash
rc deletefile "kiwi:$F/backup-key-test.txt"
```

A delete is never tested on a real copy: a key allowed to delete would delete it. Check at the provider that the key's permission is **read** (Object Read only, or the provider's equivalent).

## Bring a copy back while the server still runs

If the server is fine and you only need an older copy back, you do not need any of the steps above.

**From the panel.** Open **Backups › Restore**:

- **Restore a website**: choose the website, **From** a place, and **What** (files and databases, files only, or one database). **Check**, give the backup key file when the copies come from a place, then **Restore**. KiwiPanel brings the copies back, checks them against their sidecars, and restores them with the usual safety copies and **Undo**.
- **KiwiPanel itself**: choose the place, give the backup key file, and bring a copy back. It is put on the server, and the card shows the command to restore it, `kiwipanel panel restore <path>`. Restoring KiwiPanel stops the panel, so no button does it.

The key is used for that restore or download only, and never kept.

**From the command line**, as root, when the panel is not available but the agent runs:

```bash
kiwipanel offsite bring-back <copy> --place <place id> --key-file <key file>
```

- `<copy>` is the copy's name under the server's folder, without `.age`, for example `websites/8/backup_8_20261023_020000_full.tar.zst` or `panel/panel-20261023T020000Z.tar.zst`.
- `<place id>` is `pl-` and 8 characters. List the places with:

  ```bash
  python3 -c 'import json;[print(p["id"],p["name"]) for p in json.load(open("/etc/kiwipanel/offsite-places.json"))["places"]]'
  ```

The copy is checked against its sidecar while it comes, and kept only when it matches. The command prints where it was put:

| Copy | Put |
|---|---|
| A website archive | Beside the website's backups |
| A database dump | Among the server's database backups |
| A KiwiPanel copy | `/var/lib/kiwipanel/backups/brought-back/panel/`, removed after 7 days. Restore it with `kiwipanel panel restore <path>`. |

A copy made before the server had a backup decryption key is refused unless you add `--unauthenticated`: nothing proves it is the server's, so look at what comes back before you restore it.

## When you are done

Delete the decrypted files you no longer need, `box.conf` if you made one, and `kit.txt` from this computer (`rm -P kit.txt` on a Mac, `shred -u kit.txt` on Linux). Keep your stored key file where it was.

## Related

- [Backups and Restore](/features/backup-restore/)
- [The backup decryption key](/backups/decryption-key/)
- [Migrate](/migrate/)
- [When you think the server was hacked](/system/hacked/)
