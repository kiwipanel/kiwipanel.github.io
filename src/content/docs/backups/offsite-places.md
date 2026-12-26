---
title: "Off-Server Copies and Places"
description: "Keep an encrypted copy of every backup at up to three places you own (an S3 bucket, an SFTP folder, or a Dropbox, pCloud, Koofr, Box or Google Drive folder), and read what the Off-server copies page says about them."
lastUpdated: 2026-12-15
---

**Backups › Off-server copies** keeps a copy of this server's backups somewhere else, so losing the disk or the VPS does not lose the backups. Each storage you add is a **place**. Every copy is encrypted with your [backup decryption key](/backups/decryption-key/) before it leaves the server.

For what is backed up in the first place, see [Backups and Restore](/features/backup-restore/).

## Quick start

1. Open **Backups › Off-server copies**. If the first card says **Confirm your backup decryption key**, give it the key the installer showed (see [The backup decryption key](/backups/decryption-key/)). No place copies anything until a key is confirmed.
2. Click **+ Add a place** and pick a card under **Where should copies go?**. Follow the steps on the left of the form.
3. Fill in the fields, click **Test connection**, then **Save place**.
4. If the headline says **Off**, click **Turn on**.
5. Click **Copy now**, or wait for the next backup or the hourly run.

Cloudflare R2 is marked **recommended**: it is free up to 10 GB and charges nothing to download, so checking the copies and a recovery cost nothing extra.

![The Off-server copies page once it works: the headline Up to date at 2 places, with Copy now and Check now; under Places, a Dropbox place and a Box place, each marked up to date with its last copy, its files stored, its last check and how long it keeps copies, and the buttons Edit, Copy now and Pause](/static/offsite_copies.png)

## Add a place

You can have up to 3 places, each **active** or **paused**. Active places copy one after another. Two places at different providers protect you; a third adds cost, not safety.

The cards are in three groups:

- **Cloud storage (S3-compatible)**: a bucket and an access key.
- **Your own server (SFTP)**: an SSH login.
- **Cloud drives**: your own Dropbox, pCloud, Koofr, Box or Google Drive account.

Each card shows its steps, a link to the provider's console and pricing, and the fields to fill in. A card marked **Not tested by KiwiPanel yet** should work; run **Test connection** and a restore test before relying on it.

Below the provider's fields, every place has:

- **Name of this place**: a label for the cards and lists.
- **Keep copies here (days)**: leave it empty to follow **Old copies at the places** on [Backups › Settings](/backups/settings/). A number makes KiwiPanel delete this place's copies after that many days, whatever the setting says.
- **This server's name**: a label only. The folder at the place uses a fixed server ID (`srv-` and 10 characters), so renaming never starts a second folder.

Give KiwiPanel access to that one bucket or folder only. Secrets (access keys, passwords, tokens) are stored encrypted and never shown again.

### Cloudflare R2

1. In the Cloudflare dashboard, open R2 Object Storage and create a bucket (it stays private).
2. Copy your **Account ID** from the R2 overview page into **Account ID**. Choose **European Union** under **Jurisdiction** only if the bucket was made in that jurisdiction.
3. Choose **Manage API tokens**, then **Create API token**: permission **Object Read & Write**, applied to this bucket only.
4. Copy the Access Key ID and the Secret Access Key into the form. The secret is shown only once.

The card builds the endpoint from the Account ID; the region is `auto`.

### Backblaze B2

1. In Backblaze, open **Buckets** and **Create a Bucket**: a unique name, **Files in Bucket: Private**.
2. Copy the bucket's **Endpoint** (for example `s3.us-west-004.backblazeb2.com`) into **Endpoint**, or only its region (`us-west-004`) into **Region**.
3. In the bucket's **Lifecycle Settings**, choose **Keep only the last version of the file**, so the copies KiwiPanel deletes stop taking space.
4. Open **Application Keys** and **Add a New Application Key**: this bucket only, **Read and Write**.
5. Copy the keyID and the applicationKey into the form. B2's master application key does not work here.

### Hetzner Object Storage

1. In the Hetzner Cloud Console, open your project, then **Object Storage**, and create a private bucket in a location.
2. Choose the same **Location** on the card: Falkenstein, Nuremberg or Helsinki.
3. Open **Security**, then **S3 credentials**, and generate credentials. They reach every bucket of the project: keep these copies in a project of their own.
4. Copy the Access key and the Secret key into the form.

### MEGA S4

Your MEGA plan must include S4 Object Storage; an ordinary MEGA account cannot be used. Create a bucket in a region, choose the same **Region** on the card, and create an S4 access key.

### Other S3-compatible

The card **Other S3-compatible** has a **Provider** list: Amazon S3, Wasabi, DigitalOcean Spaces, MinIO, and **Any other S3-compatible storage**.

1. At your provider, create a private bucket for these copies.
2. Create an access key limited to that bucket, with read and write access (and delete, if KiwiPanel is to delete old copies).
3. Enter the provider's S3 **Endpoint** and, if it asks for one, the bucket's **Region**, then the **Bucket** and the key. For Amazon S3, leave the endpoint empty and give the region.

Every S3 card also has an optional **Folder in the bucket**.

### SFTP: a Hetzner Storage Box or your own server

Fill in **Host**, **Port**, **User** and **Folder for the copies**. The **Hetzner Storage Box** card fills port 23 and keeps the folder under the box's home. On **Other SFTP server**, the folder is under the user's home (`kiwipanel`) or an absolute path (`/srv/backups/kiwipanel`).

**Sign in with:**

- **This server's key** (safer): KiwiPanel makes an SSH key pair on this server and shows the public key. Add it to the SFTP user's `~/.ssh/authorized_keys`. For a Storage Box, the card shows a command to run on a computer that can already log in. The private key never leaves the server.
- **A password**: the SFTP user's password.

**Confirm the server's host key once:**

1. Click **Get the server's key**. KiwiPanel connects, reads the key the server presents, and disconnects before any login: no user name, key or password is sent.
2. Compare the **Fingerprint** with one you got another way: for a Storage Box, the fingerprints Hetzner lists in its Storage Box documentation; for your own server, `ssh-keygen -lf /etc/ssh/ssh_host_ed25519_key.pub` run on it.
3. Tick **I compared it: this is my server's key**.

From then on every connection must present exactly that key. A changed key stops the copies until you confirm the new one.

### Cloud drives: Dropbox, pCloud, Box

Dropbox, pCloud and Box sign in with rclone on your own computer, once:

1. Install rclone on your own computer: <https://rclone.org/downloads/> (on a Mac: `brew install rclone`).
2. Run the command the card shows: `rclone authorize "dropbox"`, `rclone authorize "pcloud"` or `rclone authorize "box"`. A browser opens: sign in and allow rclone's access.
3. Paste the whole output into **Token**. The arrow lines around the token are dropped.
4. Choose a **Folder for the copies**, then **Test connection** and **Save place**.

Each uses rclone's own app, which reaches your whole account. KiwiPanel writes only in the folder you choose, but whoever takes the server could read the rest of that account and delete the copies. Keep these copies in an account used for nothing else.

- **Dropbox**: the sign-in renews itself. Revoke it at dropbox.com, Settings, Connected apps.
- **pCloud**: also choose **Region of your account**, **US** or **EU**. rclone does not print it: if Test connection says pCloud refused the sign-in, choose the other region and test again.
- **Box**: Since v0.9.52. Box renews its token at every use and ends the old one, so KiwiPanel keeps the newest token itself, on the server, root-only. Give the token to this server only: if anything else uses it too, one of the two stops working. A paused Box place is called once a month so its sign-in does not expire. Box's free plan takes files up to 250 MB; a larger backup is named on the place's card instead of being tried every day.

### Koofr

No rclone needed. At Koofr, open **Preferences**, then **Passwords**, and generate an app password named KiwiPanel. Fill in the **Email** you sign in with, that **App password**, and a folder. Never use your Koofr account password. The password is sent only to Koofr itself.

### Google Drive

Since v0.9.52. Google verified KiwiPanel's app on 15 December 2026, so its sign-in page shows KiwiPanel's name and logo. A build without KiwiPanel's Google app says "Google Drive is not available in this build" on the card.

No rclone and nothing to paste. KiwiPanel signs in with a short code:

1. On the **Google Drive** card, click **Sign in with Google**. The card shows an address and a code.
2. On any phone or computer, open that address and type the code exactly as shown (it is case-sensitive). Sign in to the Google account that will hold the copies and press **Allow**.
3. Within seconds the card says **Signed in as** your address. Choose a name for KiwiPanel's folder (`KiwiPanel` by default), then **Test connection** and **Save place**.

![The Google Drive card while it waits for you: the steps at Google Drive on the left; on the right the address google.com/device, the code with a Copy button, "Waiting for you to allow KiwiPanel… About 30 min left" and Cancel, then the fields Name of this place, Keep copies here (days) and This server's name](/static/google_drive_sign_in.png)

The code is valid for about 30 minutes; **Cancel** stops waiting. If you refuse on Google's page, nothing is saved.

- **Only its own files.** KiwiPanel asks for one permission, `drive.file`: it sees and changes only the files it creates, never the rest of your Drive. KiwiPanel makes its folder at the first **Save place** and keeps it by its ID, so renaming or moving it in Drive later is fine. A folder you make yourself in Drive is invisible to KiwiPanel.
- **Files you add yourself are invisible too.** A file you upload into KiwiPanel's folder at drive.google.com is never seen, copied, counted or deleted by KiwiPanel. That includes a backup you downloaded and upload again: KiwiPanel cannot see it, so put it back from Drive's trash instead when you can (a file restored from the trash, or moved back, keeps working).
- **This server's folder** (named after the server's ID, such as `srv-k3xadm7pqz`) must stay where KiwiPanel made it. Before every copy run KiwiPanel looks for it, and uploads nothing while it is in Drive's trash, moved out of KiwiPanel's folder, or there twice (two folders of that name, of which KiwiPanel would read only one). The place's card says which, and what to do: restore it from the trash, move it back, or delete the newer of the two. KiwiPanel never makes a second folder quietly, which would leave the copies in the first one unseen.
- **Space.** Google's free 15 GB is shared with Gmail and Google Photos. A backup larger than the free space is not uploaded and is named on the place's card. A Google Workspace account with pooled storage may not tell its free space; then nothing is refused for it.
- **Checking without downloading.** Google Drive keeps a SHA-256 of every file. KiwiPanel compares it with the encrypted copy's own record instead of downloading the copy, and the place's card says **Proven by Google Drive's checksum (no download)**. This trusts Google's record of the bytes; bringing a copy back still downloads it and checks it in full.
- **One Google account, every server.** Every KiwiPanel server signed in to the same Google account can see and delete every other one's copies there. Removing KiwiPanel at <https://myaccount.google.com/connections> stops all of them at once. Nothing is deleted: signing in again (on the card's **Edit**, **Sign in again**) brings back access to every backup already there. To keep servers apart, use one Google account per server.
- **Another account.** Signing a place in to a different Google account makes it a new place; the page asks first, naming both addresses. The backups in the first account stay there.
- **Removing the place** in KiwiPanel calls nothing at Google and deletes nothing in your Drive.
- A Google Workspace administrator can block KiwiPanel; the card then says so.

### Test connection

**Test connection** tests the form as shown, saved or not. It writes a test file with a name nothing else has, reads it back, overwrites it and deletes it, then says in plain words what to fix. The provider's own message is under its details.

A stored secret is reused only for the endpoint and access key (or host, port and user) it was saved with. On another card, or with another key, type the secret again.

## Change, pause or remove a place

Each place has its own card under **Places**:

- **Edit** opens the form on that place. A place keeps its provider: to copy somewhere else, add a place. Pointing a place at another bucket or folder makes it a new place: copies already made stay where they are, every backup is copied again, and nothing there counts as checked until it is read back.
- **Copy now** on a place's card gives that place its turn right after the one in progress.
- **Pause** stops new copies there. The copies already there stay, can be restored, and are not deleted by age. **Resume** starts again.
- **⋯ › Record a restore test…** records today's date when you restored a copy from that place yourself and it worked. A restore from the Restore page is recorded by itself. The card shows **Restore last tested**.
- **⋯ › Remove** forgets the place's login. Nothing at the place is deleted, and storage charges may continue. It is listed under **Places you left** until you click **Dismiss**.

## What is copied, and when

- **What**: website backups and database backups (manual, scheduled, imported, and those taken before a website delete), as chosen on [Backups › Settings](/backups/settings/). Safety copies are never copied. KiwiPanel's own daily copies are copied only while encryption is on, because they hold every password of the panel.
- **When**: after every backup, every hour, and with **Copy now**. Whatever is not off the server yet is copied, newest first.
- A copy at a place is never overwritten. Deleting a backup on this server never deletes its copy.
- The first copy to a new place reaches back only as many days as **First copy reaches back** says. A backup older than a place keeps copies is not copied there.
- A backup that would take more than about 20 hours to upload at the place's speed is not started; the place's card names it. Raise the **Speed limit** on **Backups › Settings**.
- For Dropbox, pCloud, Koofr, Box and Google Drive, a backup larger than the free space there is not uploaded and is named on the card.

![The Off-server copies page during a copy run: the headline Copying, "1 of 2 places up to date", a progress bar "Copying to the Google Drive place: 26 of 51 backups, 1.1 GB of 4.9 GB, 23%" with the backup being copied now; Details open with Copies, Copies go to, Server, Agent, rclone, Last test, Last copy and Last check; under Places, an S3 place marked up to date and a Google Drive place marked catching up, whose copies are proven by Google Drive's checksum with no download](/static/offsite_copying.jpg)

A failing place is tried again later by itself: the card shows **Next attempt**, and **Copy now** tries at once.

Moving to a new server? Use **Migrate › Move this server away** instead of **Copy now**: a move first takes a fresh full backup of every website and waits until every copy is checked. See [Move this server away](/migrate/move-server-away/).

## Checking the copies

- **After upload**: every KiwiPanel copy is downloaded and compared with its record. From the release after v0.9.56, so is each new website and database copy, so **Can I restore?** counts last night's backup right away. Your provider may charge for the download.
- **Every week**: the newest copy of each website, database and KiwiPanel that was not checked yet. Up to v0.9.56 this is the only check of website and database copies, so with daily backups **Can I restore?** can show a website's backup as several days old while a newer copy is stored: press **Check now**.
- **Check now** downloads the newest copy of each again at every place, even when already checked, and compares it. Nothing is changed. Your provider may charge for the download.
- **Google Drive** is the exception: its copies are checked by Drive's own SHA-256 of the stored file, with no download (see [Google Drive](#google-drive)).

A copy that does not match is a check failure. While one stands, KiwiPanel deletes nothing at that place. "Checked" means the place still holds exactly what was uploaded; that your key opens it is proven when you bring one back.

## Old copies at a place

With **KiwiPanel deletes them after the days** (30 by default), KiwiPanel deletes older copies once a day. It always keeps the newest copy and the newest checked copy of every website, database and KiwiPanel itself, deletes at most half of one of them a day, keeps a full backup while a differential there needs it, and deletes nothing while a copy fails its check.

With **My storage provider deletes them**, KiwiPanel deletes nothing: add a rule at the provider that deletes old copies. Use this with a key that cannot delete and the provider's versioning or object lock, which are the only protection for older copies against a compromised server.

## Reading the page

The headline at the top is the same verdict as the health check `kiwipanel:offsite_copies`:

| Headline | Meaning |
|---|---|
| **Not set up** | No place yet. |
| **Waiting for the backup decryption key** | Copies start once the key is confirmed. |
| **Off** | Nothing is copied. **Turn on** starts. |
| **Paused** | Every place is paused. |
| **Copying** | A copy run is in progress. |
| **Up to date** | The last copy ran well. With several places: "Up to date at 2 places", or which ones are not. |
| **Not checked recently** | Copies work, but no check succeeded for 14 days. |
| **Needs attention** | A place is failing; the line says why. |

Each place's badge says how that place is doing:

- **up to date**: its last copy ran well.
- **catching up**: its first copy is running, or backups are still waiting for it.
- **retrying**: its last copy runs failed; the next attempt is named.
- **copies missing**: copies KiwiPanel uploaded there are gone, and KiwiPanel did not delete them; the line names the first ones. Someone removed them at the place: if it has a trash (Google Drive, Dropbox, Box), restore them from there within 30 days. Copies KiwiPanel's own retention would have deleted soon anyway are not counted. The warning goes once the copies are back, or after 30 days.
- **falling behind**: backups left this server in the last 7 days before reaching it. Raise the speed limit, or keep more backups on this server.
- **failing**: it needs you. The line says why: a refused login, a copy that failed its check, a backup too large or too slow, no copy run for more than a day.
- **paused**.

**Can I restore?** lists each website at each place: **Ready** (a complete, checked set), **Best effort** (files and database copies taken apart), **Not checked yet**, **Getting old** and **Old** (newest set older than 36 hours or 7 days, or than one and a half or three schedule intervals), **Not here** and **No backup**. **Restore** opens [Backups › Restore](/backups/restore/) on that website and place.

**Stored at each place** charts the size of this server's copies at each place over the last 90 days.

## Who can do this

- **Administrators**: add, edit, pause, resume and remove places, Copy now, Check now, Turn on and off.
- **The root administrator**: the key actions listed on [The backup decryption key](/backups/decryption-key/#who-can-do-this).
- Demo accounts see the page and change nothing. Website owners do not see it.

## Troubleshooting

| You see | What to do |
|---|---|
| The access key or its secret is wrong | Make a new key at the provider and paste both parts again. |
| This bucket does not exist under this account | Check the bucket's name, and the account ID, region or location on the card. |
| This key can read but not write | Give the key read and write access to the bucket (on R2: Object Read & Write). |
| Needed only if KiwiPanel deletes old copies | The key cannot delete. Fine with **My storage provider deletes them**; otherwise allow delete. |
| This server cannot reach … | Check the endpoint, region or host, and that the server can reach the internet. |
| The SFTP server refused this login | Add this server's public key to the SFTP user (or check the password) and the user name. |
| The SFTP server presented a different key than the one you confirmed | The server was reinstalled, or someone is in between. Compare the new fingerprint as at first, and confirm it only then. |
| The Dropbox sign-in no longer works | Run `rclone authorize "dropbox"` again and paste the new token. |
| pCloud refused this sign-in | Choose the other region and test again; if both fail, sign in again with rclone. |
| Box refused the sign-in | Run `rclone authorize "box"` again and paste the new token. Use it for this server only. |
| Google no longer accepts this sign-in | KiwiPanel was removed at myaccount.google.com/connections, or the sign-in went unused for six months. **Edit** the place and **Sign in again** with the same Google account: the backups there come back. |
| Your Drive has two folders named KiwiPanel | Rename or delete one at drive.google.com, or choose another folder name. |
| This server's folder … is in Google Drive's trash | Restore it from Drive's trash; KiwiPanel then sees its copies again. To start over instead, delete it from the trash for good. |
| This server's folder … is no longer in KiwiPanel's folder | It was moved elsewhere in your Drive. Search Drive for its name and move it back into KiwiPanel's folder. |
| Google Drive holds 2 folders named … in KiwiPanel's folder | Keep the older one, which holds the copies made before, and delete the newer one at drive.google.com. KiwiPanel then copies again what the older one lacks. |
| You did not allow KiwiPanel to store files in your Drive | Sign in again and tick the Drive permission on Google's page. |
| Koofr refused this email and app password | Check the email, or make a new app password at Koofr. |
| Your Dropbox (pCloud, Koofr, Box, Google Drive) is full | Free space there, or choose a larger place. |
| **+ Add a place** is greyed out | Confirm the backup decryption key first, or remove a place: 3 is the most. |
| A place's last copy says "nothing copied: no backup decryption key is confirmed" | Confirm the key on the first card. |
| A place's badge says **copies missing** | Copies were deleted at the place by someone else. Restore them from the provider's trash if it has one; otherwise the next backups are copied as usual. |
| Many copies failed their check | Run **Check now**. Old copies are kept until it is resolved. |

## Related

- [The backup decryption key](/backups/decryption-key/)
- [Backups › Settings](/backups/settings/)
- [Backups › Restore](/backups/restore/)
- [Recovering Off-Server Copies](/features/restore-off-server/)
