---
title: "Installing WordPress"
description: "Install WordPress on a PHP website while creating it or from its Apps tab. Who may, what the website needs, what KiwiPanel does step by step, the administrator's login, failures, restarts, and starting over."
lastUpdated: 2026-12-12
---

KiwiPanel installs **WordPress** on a PHP website in about half a minute. It creates (or reuses) the website's database, downloads WordPress from wordpress.org, checks every file, configures it, installs it and, if you want, turns on **LiteSpeed Cache**. You get the administrator's login at the end.

There are two ways in:

- **While creating a website:** in the wizard's **Database** step, set **Application** to **WordPress**. The install starts by itself as soon as the website is ready.
- **On an existing website:** open the website, then its **Apps** tab.

![An image](/static/create_wordpress.png)

One app per website, at the website's root. For a second WordPress, create a second website (a subdomain is fine).

## Quick start

<div class="code-group">

```text title="Apps tab"
1. Websites › your PHP website › Apps.
2. The WordPress card checks the website. When its badge
   says "Ready" (or "Ready · 1 warning"), press Install.
3. Give the site title and the administrator's email
   (the name is suggested; change it if you like). Press Install.
4. Copy the login now: it is shown once, on this page.
5. Follow the steps until "Installed", then log in at
   http://<your domain>/wp-admin/.
```

```text title="Create Website"
1. Websites › Create Website, type PHP.
2. In the Database step, Application: WordPress
   (this turns "Create a database" on).
3. Give the site title and the administrator's email.
4. Review & Continue, then Confirm & Create.
5. On the success page, wait for "WordPress … is installed",
   then press "Get the administrator password" and copy the login.
```

</div>

## Who can do this

| Who | May install |
|---|---|
| A full administrator | On any PHP website. |
| A website's owner (client) | On their own websites, when their plan includes the **App installer**. |
| A demo account | Never: Install answers "Demo mode: This action is disabled in demo mode" and nothing starts. |

An owner whose plan does not include it sees the reason on the Apps tab and in the wizard. The owner can still use **Reset admin password** and **Empty website** on their own website.

:::note[Where the switch is]
**Users › Plans**, then a plan, **Edit**, **App installer** (on by default). A fresh server has only the **Admin** system plan, which cannot be edited and always allows it: create your own plans for clients, and switch it off there.
:::

## What the website needs

The WordPress card checks the website when the tab opens, and tells you what is missing **before** anything changes.

- **A PHP website.** Static and proxy websites have no Apps tab.
- **An empty website folder.** `public_html` may hold only KiwiPanel's default `index.html` and `.well-known/`. KiwiPanel **never installs over existing files**; there is no "reinstall" or "overwrite". See [Starting over](#starting-over).
- **PHP 7.4 or newer** with `mysqli`, `curl`, `zip` and `json`. Missing *recommended* modules (`mbstring`, `xml`, `gd`, `intl`, `imagick`) are listed as warnings and do not stop the install.
- **About 200 MB free** on the disk that holds the website, plus KiwiPanel's usual reserve (1 GiB or 5 % of the disk, whichever is more).
- **A database.** With no database, one is created and counts against the owner's plan (refused when the plan is full). With exactly one database that is empty, that one is used. In any other case a new one is created: KiwiPanel never guesses which of several databases you meant.
- **Nothing else running for the website.** While a backup, a restore or another app job runs for it, Install is refused ("Something already runs for this website: …"), and the other way round.

:::caution[AlmaLinux, Rocky Linux and RHEL servers]
The installer adds PHP's `xml` module on these servers, but not `mbstring`, `gd`, `intl` or `imagick`. On version 9, LiteSpeed's repository cannot install any of those four: they need libraries the repository does not ship. On version 10 it still cannot install `intl`, while `gd` and `imagick` can be installed by hand, for example `dnf install --disableexcludes=main lsphp84-gd lsphp84-pecl-imagick`. WordPress installs and serves pages without them, and the card lists them as warnings; image thumbnails need `gd`. Debian and Ubuntu servers have them.
:::

## The form

| Field | Notes |
|---|---|
| **Site title** | Up to 200 characters. Change it later in wp-admin → Settings → General. |
| **Language** | English (United States) for now. |
| **Administrator name** | Suggested as `admin_` plus 6 random characters (for example `admin_k7m2qx`), so you can tell it is the site's administrator while bots that try `admin` or the site's name do not guess it. Characters that look alike (`0` and `o`, `1`, `l` and `i`) are never used. Change it if you like: 3 to 60 characters, lower-case letters, digits and `_ . - @`, never `admin`, `administrator` or `root`. |
| **Administrator email** | Required; the owner's email by default. WordPress sends nothing at install. You can also sign in with it (below). |
| **Install and turn on LiteSpeed Cache** | Ticked by default. |

## What KiwiPanel does

The steps appear on the page as they run:

| Step | What happens |
|---|---|
| Check the website | The checks above, again, just before anything changes. |
| WP-CLI | KiwiPanel's own copy of WP-CLI, pinned by its SHA-256 and checked before every use (downloaded once into `/var/lib/kiwipanel/shared-tools/wp-cli/`). |
| Download WordPress | The latest release from wordpress.org, its published checksum checked while it downloads. |
| Unpack, Verify the files | Unpacked as the website's own user, then every file checked against WordPress's own checksums. |
| Configure | `wp-config.php` with the database's credentials. |
| Install | WordPress installed with your title, administrator and email. |
| Remove the default page | KiwiPanel's default `index.html` is deleted. |
| LiteSpeed Cache | Installed and turned on, if ticked. A failure here is only a warning. |
| Check the homepage | The site answers through OpenLiteSpeed. A failure here is only a warning: the site is kept. |

Every program runs as **the website's own Linux user**, in the same sandbox as the website's terminal, never as root. Passwords are passed on the program's input, never on its command line.

Some choices are made for you:

- **The address** is `http://<your domain>`, or `https://` when the website already has a certificate. Add a certificate and turn on **Force HTTPS** later: the site then works over https with no redirect loop.
- **Permalinks** stay WordPress's default (plain links). Choose pretty links on the site's [WordPress Toolkit](/wordpress/toolkit/#wordpress-settings) page, or in wp-admin → Settings → Permalinks. WordPress writes its rules into `.htaccess`, and OpenLiteSpeed applies a changed `.htaccess` within about a minute (seconds when it is saved in the file manager).

:::tip[When wordpress.org is busy]
wordpress.org limits how many requests one server may send. When it answers **429 Too Many Requests** (or 503), KiwiPanel asks again twice, waiting as long as wordpress.org says, or 5 then 15 seconds. If the limit lasts longer, the install ends with "Nothing was changed" and "… try again in a few minutes": nothing is wrong with the website.
:::

## Your administrator login

KiwiPanel generates a strong password and **stores it nowhere**: not in its database, not in its logs, not in the activity log. So it is shown **once**.

**On the Apps tab**, the **Your administrator login** card shows the site, the login address, the administrator and the password:

- each of them has a **Copy** button, and **Copy login details** copies them all at once, ready to paste into a password manager:

  ```text
  Site: http://example.com
  Log in at: http://example.com/wp-admin/
  Administrator: admin_k7m2qx
  Or sign in with: owner@example.com
  Password: …
  ```

- WordPress also accepts the **email** in place of the name on its login page, so you never need to remember the random name;
- leaving or reloading the page loses the password.

**From the wizard**, the install starts in the background, so its first password reaches no one. When WordPress is installed, the success page shows **Get the administrator password**: it sets a new password on the administrator the install created and shows it once, with **Copy login details**. Pressing it again sets another one.

:::caution[Lost it?]
On the Apps tab, **Reset admin password** lists the WordPress administrators. The one KiwiPanel created is selected when it is still there; otherwise choose one. Confirm, and a new password is shown once. WordPress sends no "password changed" email.
:::

## Once it is installed

The Apps tab then shows the WordPress card, marked **Installed**, with its version, where it came from (**Installed by KiwiPanel** or **Found on the website**), the administrator and the address. Its buttons:

- **WordPress Toolkit** opens the site's page in [WordPress › WordPress Toolkit](/wordpress/toolkit/): updates, permalinks and other settings, hardening, a one-time login to wp-admin, file checks and staging copies. Shown to whoever may use the Toolkit.
- **Reset admin password**, described below.

## If an install fails

The steps show where it stopped, and the card **The install failed** says what happened. The login card is taken away: no account was created, so there is nothing to log in with.

- **"Nothing was changed"**: KiwiPanel removed everything the install had added (only the files that were not there before), and the database too when the install had created it. Fix the cause and press **Install** again.
- **Files were left behind**: the message names them. The folder is no longer empty, so Install stays refused until it is: use [Empty website](#starting-over).

When you come back to the tab later, the last failure is shown at the top until the next install starts.

## If the panel or the agent restarts during an install

No step that writes is ever run twice. KiwiPanel looks at what is there:

- **The agent is still running the install** (only the panel restarted): KiwiPanel picks it up again and the page shows its progress.
- **WordPress is there:** the install counts as done. Its password was never shown: use **Reset admin password**.
- **Nothing of WordPress is there:** "Nothing was changed", and a database the install had created is removed.
- **Some files are there:** the install is marked failed, with the files named.

Reloading the page during an install is safe: the progress is picked up again (without the password, which was shown only on the first page).

## Starting over

KiwiPanel never installs over a website that has content. To start again, use **Empty website**: when the website's folder is not empty, the Apps tab shows a **Start over** card.

1. Press **Empty website…**. The dialog says how many entries `public_html` holds and lists the website's databases, all ticked. Untick a database to keep it as it is.
2. Type the website's domain and press **Back up and empty**.

| Step | What happens |
|---|---|
| Check | Everything is checked before anything changes: nothing mounted in the folder, and each ticked database really belongs to this website. A refusal changes nothing. |
| Back up | A **full backup** of the website, files and every database, always; there is no way to skip it. If it fails, nothing is changed. The newest 3 of these backups are kept per website (**Before Empty website** on the Backups tab); your own backups are never removed. |
| Empty the databases | Each ticked database loses its tables, views, routines, triggers and events. The database itself, its user and its password stay. |
| Empty the folder | Everything in `public_html` is deleted except `.well-known`, and KiwiPanel's default page is put back. |

The domain, the certificate, the website's settings, its Linux user and its other folders stay. The message at the end names the backup: restore it from the website's **Backups** tab to get everything back.

Who may: full administrators on any website; a website's owner on their own, even when their plan does not include the app installer.

:::tip[Installing again after emptying]
With exactly one database, an install reuses it once it is empty. With two or more, KiwiPanel creates a new one rather than guess: delete the ones you do not need on the **Database** tab first.
:::

## Troubleshooting

| Message | What to do |
|---|---|
| "This website's folder is not empty" | Something besides the default page is in `public_html`. Use [Empty website](#starting-over), or remove the files in **Files**. |
| "WordPress is already installed in this website" | It is there already. Use **Reset admin password** to get in, or **Empty website** to start over. |
| "Your plan does not include the app installer" | Ask an administrator to switch **App installer** on in your plan. |
| "Something already runs for this website: …" | A backup, restore or app job is running. Wait for it to end. |
| "… answered 429 Too Many Requests … try again in a few minutes" | wordpress.org is limiting this server. Nothing was changed; press Install again later. |
| "The PHP module … is missing" (orange) | A warning only. WordPress works; on AlmaLinux, Rocky and RHEL some modules cannot be installed (above). |
| **Copy** says "Select and copy by hand" | The browser refused the clipboard. Select the text and copy it yourself. |

## Related

- [Creating a Website](/website/create/): the wizard and its **Application** field.
- [Backups and Restore](/features/backup-restore/): the backup Empty website takes, and restoring it.
- [PHP Security](/features/phpsecurity/): what a website's PHP may do (WordPress works under the default **Standard** preset, not under **Strict**).
- [WordPress Toolkit](/wordpress/toolkit/): managing the site once it is installed.
- [Locations](/introduction/locations/): where KiwiPanel keeps its files on the server, WP-CLI included.
