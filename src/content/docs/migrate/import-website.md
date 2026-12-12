---
title: "Import a Website"
description: "Bring one website over from another KiwiPanel server's off-server backups, with that server's backup key file."
lastUpdated: 2026-12-12
---

**Migrate › Import a website** brings one website from another KiwiPanel server, out of that server's backups at a place, with that server's backup key file. It becomes a new website of a client you choose here. Nothing on this server is changed, and nothing else of the old server comes with it.

To bring a whole server, or several of its websites with their owners, use [Move a server here](/migrate/move-server-here/). From another panel, use [From another panel](/migrate/other-panel/). To put back one of this server's own websites, use **Backups › Restore** (see [The Restore page](/backups/restore/)).

## What you need

- Access to the place where the old server keeps its backups: one of this server's places, or the place's details and login typed for this import. A login that can only read is enough.
- **The old server's backup key file** (`kiwipanel-backup-key-….txt`), or the key it holds. It is kept in the page until you press **Start over** or leave it, and never saved.
- The panel opened over HTTPS (port 8443 or the panel's address). A step that carries a key or a login is refused over plain HTTP.

Only the old server's encrypted copies whose seal checks out are listed. A differential backup is never imported on its own.

## Quick start

1. Open **Migrate › Import a website**.
2. **Place**: choose one of this server's places, or **Another place: type its details** and fill in its kind (S3 storage, SFTP server, Dropbox, pCloud, Koofr, Box) and login. A typed place is used for this import only and never saved. Box comes with the release after v0.9.51; make a new Box token for the import, because Box's token works once and the old server's own token would stop working there.
3. If the old server's folder sits elsewhere in the same storage (another bucket prefix), give it under **Folder at that place**.
4. Choose the old server's backup key file, or paste the key, and press **List the server folders**.
5. Pick the old server's folder, then the website, then the backup. Older backups are listed too.
6. Press **Review the import**. The backup is downloaded to this server and checked; nothing is made yet.
7. Check **The new website**: its domain, the **Owner** here (a client) and the **PHP version**.
8. Read **What comes over** and **What you do afterwards**.
9. Type the domain to confirm and press **Import**.

The import runs on its own. Its steps show on the page, and the card **Imports in the last 24 hours** lists recent imports. A page you reload picks up a running import, or the review you left open.

## What comes over

Always:

- the website's files;
- its databases, when the backup is a full one, restored as the new website's own MariaDB user (views, triggers and routines belong to that account). WordPress's `wp-config.php` is pointed at its new database.

When the backup holds the website's settings record:

- its PHP settings (not custom PHP directives: those can loosen this server's PHP limits, so read them and add them on the PHP tab yourself);
- its rewrite rules and its password-protected folders, with their users;
- KiwiPanel's WordPress hardening;
- Force HTTPS, turned on by itself once the website has a certificate here;
- its KiwiPanel cron jobs, turned off: turn each on, on the **Cron jobs** tab, once the website works here (cron jobs come with v0.9.52).

From the old server's KiwiPanel copy at the same place, read during the review with the same key file:

- each database's old name and password, when the name comes out the same here for the owner you chose (a website database's name starts from its owner's); otherwise the database gets a new name and password;
- the website's automatic backups, and each database's;
- its certificate, when it covers the domain, its key matches and it stays valid at least a week more. A Let's Encrypt certificate then renews here once DNS points here.

The review lists each of these under **What comes over**, with the date of the KiwiPanel copy it was read from.

## What you do afterwards

The review lists what does not come, for example:

- the certificate, when none was carried: issue it on the website's **SSL** tab once the domain points here;
- reverse-proxy rules: add them on the **Reverse proxy** page;
- a proxy website's program: KiwiPanel never starts it. The website answers 503 until you run it here;
- mail.

Then point the domain's DNS to this server.

## What happens during an import

1. The website is made with the usual rules for a new website, so the owner's plan must have room for it.
2. It is closed behind KiwiPanel's own password, and the panel checks it answers with a password prompt before anything is copied in.
3. The files and the database dumps are copied in. The files run as the new website's own user, like any website's.
4. Each database is restored, WordPress is pointed at its new database, and the settings are applied.
5. The website is opened.

Any failure removes the new website whole, with its databases. One import runs at a time on a server.

## A compromised old server

Tick **The old server may have been compromised** before you import. Then nothing the old server held is carried: the databases get new passwords and the certificate is issued here again, since whoever took the old server may know them. The website's files still come from its backup: check them before you rely on them.

## Who can do this

Any administrator. A demo account can open the page but cannot read places or import.

## Troubleshooting

| You see | What to do |
|---|---|
| "wrong backup key file: …" | The copies were made for another key. The message names it: choose the key file whose name ends in the characters shown. |
| A website or backup is missing from the list | Only encrypted copies whose seal checks out are listed. A website the old server never backed up, or never sent to this place, has no copy there. |
| "a website for … already exists here" | Choose another backup, or remove that website first. A domain is never taken over. |
| "a website for … is in Recently deleted here" | Restore that website on **Websites › Recently deleted**, or delete it permanently there, then import again. |
| "… is being imported now" | One import runs at a time. Start this one when the other ends; the review is kept. |
| "this page was opened over plain HTTP" | Open the panel at `https://<server IP>:8443` or at its address. |
| "PHP … is not installed here: PHP … is chosen instead" | Install the old version first if the website needs it (see [Applications](/settings/applications/)), then review again. |
| "Failed, nothing was changed: …" | Read the reason. The new website was removed whole; fix the cause and import again. |
| "Failed, needs attention: …" | The new website could not be removed and stays closed behind KiwiPanel's password. Delete it on **Websites**, then import again. |
| "This is a files-only backup: its databases are not in it." | Its databases are not in it. Choose a full backup, or import the databases on the website's **Database** tab afterwards. |

## Related

- [Migrate](/migrate/)
- [Move a server here](/migrate/move-server-here/)
- [Backups and restore](/features/backup-restore/)
