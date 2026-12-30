---
title: "From Another Panel"
description: "Import websites from cPanel, DirectAdmin, aaPanel, CloudPanel, CyberPanel, FastPanel, HestiaCP, LarVPS, Virtualmin, WPTangToc OLS or a hand-built nginx or Apache server, checked against the old site before they open."
lastUpdated: 2026-12-30
---

**Migrate › From another panel** brings websites from a server that does not run KiwiPanel: one website, or several one after another. This server connects to the old server over SSH, exports each website there, brings it back, imports it as a new website of a client you choose, compares it with what the old server answered, and opens it. Each website gets a report of what is left for you to do.

Nothing on this server is changed, and nothing on the old server is changed except a temporary folder that is removed at the end. The old website keeps running until you point DNS here.

From another KiwiPanel server, use [Import a website](/migrate/import-website/) or [Move a server here](/migrate/move-server-here/) instead.

## Which servers it reads

| Old server | Notes |
|---|---|
| aaPanel | Give its database login when asked. |
| CloudPanel | Reverse-proxy, Node.js and Python sites are listed but not ticked. |
| CyberPanel | |
| FastPanel | |
| HestiaCP | |
| LarVPS | Websites that only redirect and Node.js apps are listed but not ticked. |
| cPanel | A hosting account: sign in, and its websites are copied straight here. No root, no SSH, and no free room in the account needed. See [From a cPanel hosting account](#from-a-cpanel-hosting-account). |
| DirectAdmin | A hosting account: sign in with a login key, choose the websites and databases, and they are copied straight here. No root, no SSH. See [From a DirectAdmin hosting account](#from-a-directadmin-hosting-account). |
| Virtualmin | Apache or nginx, sub-servers and alias servers. A disabled server is listed but not ticked. |
| WPTangToc OLS | |
| nginx or Apache set up by hand | Websites are found from the web server's configuration. A website it misses can be given by hand. |

The old server must be Linux on x86_64 or aarch64. Plesk is not read yet (see the [roadmap](/roadmap/)).

## Quick start

1. Open **Migrate › From another panel**.
2. Fill in the old server's address, **Port** (22) and **User** (root is simplest).
3. Under **Sign in with**, choose **This server's key** (run the command shown once on the old server, as that user) or **A password**.
4. If the old server's MySQL root needs a password (aaPanel, or MySQL set up by hand), tick **The old server's database needs a login** and give it.
5. Press **Check its host key**. On the old server, compare it with `ssh-keygen -lf /etc/ssh/ssh_host_ed25519_key.pub`, tick **This is the old server's key**, then **Connect**.
6. The old server's websites are listed, ticked. Untick what should not come, and choose the **Client here** for each (or one for every website).
7. Type the number of websites and press **Import the websites**.
8. When each website is **Imported**, open its **Report** and do its next steps. Then point DNS here.

## Signing in to the old server

- **This server's key**: the command adds this server's key to `~/.ssh/authorized_keys` on a line of its own. Remove that line after the move.
- **A password**: held in this server's memory for this connection only, never stored. For a user other than root it is also given to `sudo`. Many servers refuse a password for root: use the key then. Change the password after the move.
- A user other than root needs `sudo`.
- The host key is checked before anything is sent. A login that fails a few times may get this server banned by the old server's fail2ban: unban it there.

## What happens to each website

One website at a time:

1. **Exported** on the old server, by KiwiPanel's exporter, copied into a root-only folder there. The export is encrypted to a key only this server holds, and sent in pieces, so the old server needs little free space.
2. **Brought** here and checked.
3. **Reviewed**: a website KiwiPanel cannot import (below) is skipped, with the reason.
4. **Imported**: the website is made with the usual rules for a new website (the client's plan needs room), closed behind KiwiPanel's own password, and its files and databases are put in.
5. **Checked**: the pages the old server answered during the export are asked again here and compared.
6. **Opened**, unless a private file or folder (a `.env`, a backup of `wp-config.php`, an SQL dump) can be read from the web. Then it stays **Kept closed** until you fix it and press **Check again**.

A website that fails or is refused is skipped, and the rest go on. While a batch runs, no move or other import starts, and a KiwiPanel update waits.

- **Stop after this website** lets the current website finish and starts no other.
- **Start the rest** connects again and goes on, after a stop or a panel restart.
- **Try the failed ones again** imports again the websites that failed and left nothing here.
- When the old server's database server stops answering, or the connection is lost for long, the batch pauses with the website waiting, instead of failing it.

## What comes over

- The website's **document folder**. Files and folders beside it (an app's code outside `public_html`, a `.env` in the home folder) stay on the old server: the report names them, and you copy them beside `public_html` yourself.
- Its **databases**, each with a **new name and password** here. WordPress's `wp-config.php` is rewritten for them; another application's configuration (`.env` or similar) is yours to change.
- Its other domain names, its PHP version where it is installed here (else the closest), and its **rewrite rules** in `.htaccess`. A WordPress website gets WordPress's own rewrite rules.
- The **redirects** in its `.htaccess` files (`Redirect`, `RedirectMatch`, `RedirectPermanent`; comes with v0.9.59). This server's web server does not read those lines, so KiwiPanel adds each as a row on the website's **Rewrite rules** page. One it cannot translate is named in the report.
- **Dot files and folders** (`.env`, `.git`, `.svn`, `.hg`, `.ht…`) are refused on the website from the moment it is made.
- Folders the old server protected with a password stay closed (403) here: set their users again on the website's password protection page.

It never brings mail, mailboxes, the DNS zone, the old web server's own settings (kept as text in the report, never applied), a proxy website's backend program, or cron jobs.

The website's certificate comes with it when it covers the domain, has at least a week left and is not self-signed, so HTTPS works here before you change DNS. Otherwise issue one on the website's **SSL** tab once the domain points here. Force HTTPS stays off until you turn it on.

The old server's cron jobs are listed: those of no website on this page, and each website's own on its **Cron jobs** tab, under **Jobs on the old server**, with **Add as a job** (cron jobs come with v0.9.52). Turn each off on the old server once the domain points here, or it runs twice.

## Websites that cannot come

The review refuses, and nothing is made, when:

- the website is served from a folder inside its own folder with the rest of its code beside it;
- it holds more files and folders than a backup can hold;
- the client's plan has no room for the website or its databases;
- it is a proxy to an address with a path, or a proxy behind a password;
- the old server protects a folder whose name KiwiPanel cannot protect.

PostgreSQL databases are named in the report, never brought.

## The report

Each imported website is listed under **Imported from other panels**, marked **Open** or **Kept closed**, and judged **Matches the old server**, **Small differences** or **Needs your attention**. Its **Report** gives:

- **Next steps**, in order. The usual ones: fix a private file that can be read; give the application its new database login (a page that answers 500 often means it still names the old one); change WordPress's address when it names another one (the WordPress page offers **Change the address**); copy what sat beside the document folder; add the old web server's redirects and proxies again on the **Rewrite rules** and **Reverse proxy** pages; install missing PHP extensions (see [PHP Version Management](/features/phpmanage/)).
- **DNS**: each record the domain needs here, with what to change, add, remove or keep.
- **What matched the old server**, and **For your information**.

The check cannot prove mail, DNS, cron jobs running, logged-in pages, forms and payments, outgoing calls, or anything that needs the domain to point here. Try those yourself.

**Check again** runs the check again after you fixed something; a kept-closed website opens once it passes. **Discard** removes a kept-closed website with its files and databases.

## When this server cannot connect

Open **Can't connect from here? Run the exporter there yourself and bring its bundle** (for example, when the old server's SSH lets in only your own address):

1. **Make a key for this import**. Only this server can open a bundle made for it, for 7 days, and the key is removed when its import ends.
2. On the old server, as root, with `kiwipanel-export` copied there, run the commands shown (`./kiwipanel-export list`, then `./kiwipanel-export export <domain> --to <key> --out /root`).
3. Upload the `.kpbundle` file (up to 50 GB), or copy it as root into the folder shown (`/var/lib/kiwipanel/backups/.import/drop`), for example with `scp`, and press **Look again**.
4. Check the review, type the domain and press **Import**.

A website the old server does not list can be given by hand under **A website it does not list: give it by hand**: its domain, document root, other names, the user its PHP runs as, and its databases.

## A compromised old server

An import from another panel never carries a database password. Tick **The old server may have been compromised** and its certificate is left behind too. The website's files still come from the old server: check them before you rely on them.

## Who can do this

Only the root administrator.

## Troubleshooting

| You see | What to do |
|---|---|
| The connection is refused or times out | Check the address and port, the old server's firewall, and its fail2ban (unban this server there). |
| "only Linux servers can be exported", or "built for x86_64 and aarch64 only" | Use the manual export on a supported machine, or move the website by hand. |
| A password login fails for root | Many servers refuse it. Use **This server's key**. |
| The batch pauses: "the database server went away" or "did not answer" | Start the old server's database server, or give its login when connecting again, then **Start the rest**. |
| A website is **Kept closed** | Open its **Report**, fix the first step, then **Check again**. |
| A page answers 500 here | The application's configuration still names the old database login: give it the new one (the report shows it). |
| A website was skipped: "a website for … already exists here" | A website here already has that domain. It is never touched. If it is in **Recently deleted**, restore it there or delete it permanently there first. |
| A website the old server does not list | Give it by hand (see above). |
| The bundle is refused after 7 days | Its key has expired: make a new key and export again. |

## From a cPanel hosting account

A shared-hosting account has no root login, so KiwiPanel signs in to cPanel itself and **streams** the files and databases straight to this server (comes with v0.9.59): cPanel sends them while it packs them, and they are saved here as they arrive. No backup is stored in the cPanel account, so this works even when the account is completely full.

### Stream the websites straight from cPanel

1. Open **Migrate › From another panel** and choose **A cPanel hosting account**.
2. Give the cPanel address as your browser shows it (usually with port 2083), the user name and the password, and press **Sign in**.
3. Press **Copy all websites to this server**. The page shows how much has come. No website is created yet.
4. The account's websites are listed: the main domain, addon domains and subdomains, each with its databases. Tick the ones you want, choose the client, type the number of websites and press **Import**.
5. Open each website's **Report**, do its next steps, then point DNS here.

The password is held in memory until the copy is done and never stored. The account is only read: the old websites keep running, unchanged.

Good to know:

- **Room on this server**: it holds the compressed copy and the imported websites side by side for a while. KiwiPanel checks the room first, and deletes the copy once its websites are in, when you close it, or after a day.
- **Time**: it depends on the hosting company's line. cPanel always sends the whole home folder, so mail, caches and old backups add to the time even though KiwiPanel does not keep them. The page says how much that is before the copy starts. An old full backup is often the largest part: delete it in cPanel first if you no longer need it.
- **A cut connection**: cPanel cannot send only the rest, so the home folder or database being copied starts again, up to three times.
- **Files the account cannot read**: cPanel leaves them out without saying so. KiwiPanel compares each website with the account's own list, and the website's report names what did not come.
- **Changes during the copy**: what a website writes after its files or database were copied does not come. For a shop or a busy site, pause it first.
- **Two-factor sign-in** is not supported yet: give the backup file instead.
- **Some hosts turn cPanel's backup page off.** Then this copy is not available: ask the host for a full backup.

cPanel's websites are not compared with the old ones, as those from a server are. Look through each website here before you change DNS.

### Use a full backup stored in cPanel

After signing in, open **Or use a full backup stored in cPanel**. Press **Use this backup** beside one the account already has, or **Make a new backup** and wait until cPanel has finished it. This way needs free room in the account: a new backup is refused when there is less room left than the account holds, because a full account stops its own websites.

KiwiPanel deletes nothing in the account: a backup it had made stays there until you remove it in cPanel.

### Upload a backup file

1. In cPanel, open **Backup** (or **Backup Wizard**) and choose **Download a Full Account Backup**. Some hosts turn this off: ask them for one. A home folder or database backup alone is not enough.
2. When it is ready, download `backup-….tar.gz`. Do not unpack it.
3. Here, open **Migrate › From another panel**, choose **A cPanel hosting account**, open **Or upload a backup file**, and choose the file. A file over 50 GB can be copied by root into the folder the page names.
4. Its websites are listed: the main domain, addon domains and subdomains, each with its databases. Tick the ones you want and import them.

### What comes from cPanel

Files, databases, the certificate when it is still valid, passwords on folders, and folders the website's `.htaccess` kept private. WordPress is pointed at its new database for you. Mail and cron jobs do not come: the report says what to set up.

An uploaded file holds the whole account, mail and password hashes included. KiwiPanel deletes the uploaded copy once its websites are in, when you close it, or after a day.

## From a DirectAdmin hosting account

KiwiPanel signs in to DirectAdmin and copies the websites and databases **you choose** straight to this server (comes with v0.9.59). Only what you tick is downloaded, nothing is stored in the account, and nothing there is changed or deleted.

1. In DirectAdmin, open **Login Keys** and make a key that allows all commands and expires tomorrow. The account's password works too, unless it uses two-factor sign-in.
2. Here, open **Migrate › From another panel** and choose **A DirectAdmin hosting account**.
3. Give the address as your browser shows it (usually with port 2222), the user name and the key, and press **Sign in**. A reseller or an administrator writes `reseller|user` as the user name.
4. Tick the websites. The databases they use are ticked for you. Press **Copy to this server**.
5. When the copy is here, choose which websites to import and press **Import**.
6. Delete the login key in DirectAdmin.

Good to know:

- **Room in the account**: none is needed. DirectAdmin sends the files while it packs them, and KiwiPanel does not use its backup feature.
- **Room on this server**: for a while it holds about three times the size of the largest website you import. The page warns you before the copy when that may not fit.
- **The key is never stored.** KiwiPanel keeps it in memory until the copy ends. Sign in again for another copy, or if KiwiPanel restarted during one.
- **A cut connection**: the part being copied starts again, up to three times. A folder over 1 GB comes in parts, so little is repeated.
- **Files DirectAdmin cannot read**: it leaves them out without saying so. KiwiPanel compares the numbers, and the website's report names what did not come.
- **Mail is not copied**, nor the websites' logs and statistics. Scheduled jobs and DNS records are listed in the report.

The websites are not compared with the old ones, as those from a server are. Look through each website here before you change DNS, and keep the old hosting until you have.

## Related

- [Migrate](/migrate/)
- [Import a website](/migrate/import-website/)
