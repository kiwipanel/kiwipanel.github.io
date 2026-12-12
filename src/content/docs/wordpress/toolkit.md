---
title: "WordPress Toolkit"
description: "The WordPress menu: every WordPress site in one list, updates with a backup first and an automatic restore, WordPress's own settings, hardening, a one-time login, Verify files and fixing WordPress's address."
lastUpdated: 2026-12-12
---

The **WordPress** menu lists every WordPress site you may manage, shows what each one runs and what is out of date, and updates it safely. Installing WordPress is on the website's **Apps** tab: see [Installing WordPress](/website/create_wordpress/).

KiwiPanel finds WordPress from the website's own files, so a site KiwiPanel installed, one you uploaded and one restored from a backup all appear the same way.

## Quick start

1. Open **WordPress** in the sidebar.
2. Click a site, then **Check site**. It reads the site's versions, plugins, themes and settings (a few seconds; nothing is changed).
3. In the **Update** card, untick what you want to keep, then **Update now**. A full backup is taken first, and a failed update is restored by itself.

## The list

The list shows each site's WordPress version (with **update to x.y.z** when a newer release exists), its PHP version, the owner (administrators only), **Last check** and **Warnings**.

- KiwiPanel reads one file in each PHP website, `public_html/wp-includes/version.php`, without running any PHP. The result is reused for 10 minutes; **Rescan** reads every website again.
- WordPress is looked for at the website's root only, not in a subfolder. Static and proxy websites are never listed.
- **Found on the website** under a site means KiwiPanel did not install it.
- Plugin and theme update counts come from each site's last **Check site**. **Check all** queues a check of every listed site, one at a time.
- **Last check** is marked **old** after a day.
- Warnings: **Files changed** (the last Verify files found differences), **WP-CLI reported errors**, **Could not read the website's files**.
- The filters **Needs an update** and **Has warnings** narrow the list.

### Mass updates

Administrators can tick sites (or the box in the header for every shown site), choose **Core**, **Plugins** and **Themes**, then press **Update the selected sites**. Each site runs the update described below in turn, with its own backup. A failure never stops the others. A summary counts the sites updated, restored, needing attention, skipped and with nothing to do. A site already queued is not queued twice.

## A site's page

Opening the page runs nothing on the website: it shows the last check. Three buttons at the top do the work:

- **Check site** reads WordPress's address, core's version and the releases offered, the plugins and themes with their versions, updates and auto-update settings, and the hardening state. Until it has run once, the page shows "This site has not been checked yet". It also runs by itself after an import, a move, a restore or an undo changed the website's files.
- **Verify files** (below).
- **Log in to wp-admin** (below).

The page warns when the last check is more than a day old, and when WordPress changed since the last check ("Press Check site again before updating").

Each run uses KiwiPanel's own copy of WP-CLI, as the website's own Linux user, in the same sandbox as the website's terminal. Plugins and themes are not loaded while the lists are read, so a broken plugin does not stop them. A broken must-use plugin stops WP-CLI itself; the page then shows the error.

Check site, Verify files and the login are refused while a backup, a restore, an install or another WordPress job runs for the same website.

The **Apps tab** button at the top goes back to the website's Apps tab.

## Update

The **Update** card lists only what has an update: core, each plugin, each theme. All are ticked. Untick what you want to keep, then press **Update now**.

Updates join the server's queue and run **one at a time on the server**, whoever starts them. The page shows "Queued" until its turn, then each step. One update:

1. Holds the website: no backup, restore, install or other update runs on it meanwhile.
2. Reads what has an update, checks free space (200 MB on the website's disk and 64 MB in `/tmp`, each plus the server's reserve) and checks that the site answers.
3. Takes **a full backup** of the website, files and databases. If it fails, nothing is changed.
4. Turns maintenance mode on, runs the updates (core first, then its database update), turns maintenance mode off and purges the page cache.
5. Checks core's files against wordpress.org's checksums, and asks for the homepage with a request no cache can answer.

During the update, visitors keep seeing cached pages; logging in to WordPress is unavailable for those few minutes.

How an update ends (**Last update** on the page):

- **Updated**: everything worked. The versions before and after are listed.
- **Restored**: the update itself failed (a step, or core files that do not match). KiwiPanel restored the files from the backup of step 3, and the database too when the update had changed it, then checked the site again.
- **Needs attention**: the update worked, but the site no longer answers where it answered before. The update is kept and **nothing is restored by itself**, because orders, comments or posts written since would be lost. The card links to the backup: the Restore page for administrators, the website's Backups tab for owners.
- **Nothing to update**: everything selected was already current.
- **Skipped**: the website was busy or not ready. Nothing was changed.

The backups taken before updates appear on the website's Backups tab as **Before WordPress update**. The newest 3 per website are kept, plus the one a failed update still points at.

If the panel or its agent restarts during an update, the update is shown as interrupted, settled from the website within a minute or two, and never run again.

## WordPress settings

The **WordPress settings** card changes WordPress's own settings. KiwiPanel runs no update schedule of its own.

- **Automatic core updates**: **Minor releases** (WordPress's default), **Every release, major ones too**, or **Off**. WordPress then updates itself in the background, without KiwiPanel's backup first and without its automatic restore. **Update now** is the safe way.
- **Auto-updates** of each plugin and theme: the value in the last column of the **Plugins** and **Themes** tables switches it.
- **Permalinks**: choose a structure and press **Apply**. WordPress writes its rules into `.htaccess`, and OpenLiteSpeed applies them within about a minute.
- **Use https:// for this site's address**: shown when the website has a certificate but WordPress's address is still `http://`. It changes WordPress's `home` and `siteurl`. Issue a certificate on the website's [SSL tab](/website/ssl/) first.

## Hardening

The **Hardening** card. Every switch is off until you turn it on, and shows what is applied now, read back from `wp-config.php` and the web server's configuration.

| Switch | What it does | Can break |
|---|---|---|
| Turn off WordPress's theme and plugin file editor | Sets `DISALLOW_FILE_EDIT` in `wp-config.php` | Nothing a site needs |
| Block XML-RPC (xmlrpc.php) | `xmlrpc.php` answers 403 | Jetpack, the WordPress mobile apps, pingbacks and some backup services |
| Never serve wp-config.php | 403 | Nothing |
| Never run PHP in wp-content/uploads | PHP files under uploads answer 403 and never run | A plugin that keeps PHP files under uploads (rare and unsafe) |
| Never serve .git, .svn, .hg, .env and .ht… files | 403 | Nothing |

The four web-server rules are written into the web server's configuration, first in the website's [Rewrite Rules](/website/rewrite-rules/), where they are shown read-only above your own rules. OpenLiteSpeed applies only the rewrite rules of a `.htaccess`, never Apache directives, and KiwiPanel's own rules win over the `.htaccess`. If OpenLiteSpeed refuses a rule, nothing is changed and the switch stays off.

**PHP errors shown to visitors** is a warning, not a switch. WordPress shows none by default. When a site has `WP_DEBUG` on and `WP_DEBUG_DISPLAY` not false, the card shows a red warning with **Hide PHP errors from visitors**. It sets `WP_DEBUG_DISPLAY` to false and nothing else: `WP_DEBUG` and a debug log stay as they are.

## Log in to wp-admin

**Log in to wp-admin** opens a dialog with the site's WordPress administrators. Choose one and press **Log in**: a new tab opens on `/wp-admin/`, signed in as that administrator, with no password typed.

- The login works **once**, within **60 seconds**.
- It is sent to the site by POST, so it never appears in an address bar or a log. A login that arrives in an address is refused and destroyed.
- The administrator is checked again when the login is used: an account demoted meanwhile is refused.
- Each login is written to the website's [activity log](/website/activity/), so the owner can see when an administrator signed in to their WordPress.
- A WordPress network (multisite) is refused.

KiwiPanel keeps a small must-use plugin in the site for this, `wp-content/mu-plugins/kiwipanel-login.php`, and writes its own copy back before each login if the file was changed.

### HTTPS only

The login is given only when both of these are ready; until then the button shows which one is missing:

- the website has a certificate (its [SSL tab](/website/ssl/));
- WordPress's own address is `https://` (**Use https:// for this site's address**, above).

**Force HTTPS** alone is not enough: it redirects visitors but does not change WordPress's address. Changing the address back to `http://` in wp-admin stops the login again. A login that reaches the site over plain HTTP is refused and destroyed.

Behind Cloudflare, use SSL mode **Full (strict)**. With **Flexible**, Cloudflare reaches the server over plain HTTP and the login is refused.

## Verify files

**Verify files** compares the site with the checksums wordpress.org publishes, to find hacked or edited files. It changes nothing.

- **Core**, for the installed version: files that changed, files that are missing, and files that are not part of WordPress (often left by a failed update, or added by an attacker).
- **Each plugin from wordpress.org's directory**: **matches**, **changed** (the files are listed), **cannot be checked** (a premium or hand-made plugin, or a must-use plugin), or **from another WordPress release**.

Hello Dolly comes with WordPress itself and is checked against the core release, not the plugin directory. A copy equal to another release's is reported as **from another WordPress release**, not as changed. The lists stop at 200 entries.

To repair a changed plugin, restore it from a backup or reinstall it. Each run is written to the website's activity log.

## Change WordPress's address

WordPress keeps its address in its own database. A site imported, restored or uploaded under a new domain still sends visitors and logins to the old one. The site's page then shows a card: **WordPress uses old.example.com; this website is new.example.com**. It shows when WordPress's home or site address names a host that is none of the website's domains. An alias, or the `www.` form, counts as the website.

**Change WordPress's address…** opens a dialog; **Back up and change the address** queues a job:

1. A full backup (the Backups tab: **Before an address change**; the newest 3 are kept).
2. Every stored link to the old address is changed to the website's **primary domain**, in serialized data and in the escaped form page builders store too. Each address keeps its own path. Email addresses at the old domain are left alone.
3. `https://` is used when the certificate on this server is valid for the domain; otherwise `http://`, and the result says why.
4. `WP_HOME` and `WP_SITEURL` are changed when `wp-config.php` defines them.
5. Both addresses are read back. Until then, any failure puts the site back from the backup by itself (**Restored**).
6. The object cache, the permalinks and the page cache are flushed, and the homepage is checked. A failure here is only a warning: the address is already changed.

If the homepage does not answer after the change, the job ends **Needs attention** and the site is not restored by itself. Not changed: addresses written into theme or plugin files, and an old server's folder path a plugin may have stored. A WordPress network (multisite) is refused.

While the card shows, **Log in to wp-admin** is disabled: a login would take you to the old address.

## Staging copies

A site's page also has a **Staging** card: a second website with the site's files and database, for trying changes. See [Staging copies](/wordpress/staging/).

## Who can do this

- **Administrators** see every WordPress site on the server. Only they have mass updates and the switch **Website owners see the WordPress Toolkit for their own websites**, at the bottom of the list. It is on by default.
- **Website owners** see their own websites while that switch is on: the list, Check site, Verify files, updates, settings, hardening, the login and the address change. When it is off, the menu and the pages are hidden from them.
- **Demo accounts** see the pages; every button is refused.

## Troubleshooting

| What you see | What to do |
|---|---|
| A site is missing from the list | WordPress must be at the website's root (`public_html/wp-includes/version.php`) on a PHP website. Press **Rescan**. |
| "This website is busy" or "Something already runs for this website" | A backup, restore, install or other WordPress job runs on it. Try again when it ends. |
| **WP-CLI reported errors** | Open the site's page: the error names the part, often a broken must-use plugin in `wp-content/mu-plugins/`. |
| "Not enough disk space for the update" | Free space on the website's disk, or in `/tmp`. Nothing was changed. |
| **Needs attention** after an update | Open the site: often a plugin that does not work with the new version. Deactivate it in WordPress, or restore the backup the card names. |
| A core file listed as changed after an update | The update did not finish. Update again, or restore the backup taken before it. |
| **Log in to wp-admin** opens "The one-time login needs HTTPS" | Issue a certificate, then use **Use https:// for this site's address**. Behind Cloudflare, set SSL mode to Full (strict). |
| An address change used `http://` | The certificate was missing, expired or for another domain. Issue one on the SSL tab, then **Use https://**. |
| A permalink change still shows 404 | OpenLiteSpeed applies the new `.htaccess` within about a minute. Try again then. |
| The latest WordPress release is not shown | wordpress.org did not answer. KiwiPanel asks again later. |
