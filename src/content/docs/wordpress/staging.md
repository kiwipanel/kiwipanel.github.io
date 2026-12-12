---
title: "Staging copies"
description: "Make a password-protected copy of a WordPress site to try changes on, refresh it from production, change its password and remove it."
lastUpdated: 2026-12-12
---

A **staging copy** is a second website with a WordPress site's files and database, where you can try updates, plugins and changes without touching the real site (production). It is made from the **Staging** card on the site's page in the [WordPress Toolkit](/wordpress/toolkit/).

## Quick start

1. Add a DNS record (A, or AAAA) for the copy's name, pointing at this server. The card suggests the name.
2. Open **WordPress**, then the site, then the **Staging** card.
3. Check **The copy's domain**, press **New** for a password (or type your own), and keep the password.
4. Press **Create staging copy** and follow the steps until it is ready.
5. Open the copy in your browser once (it asks for the user `staging` and your password). **Log in to wp-admin** on the copy's own page then works.

## Before you start

- **The name.** The card suggests `staging.example.com` for `example.com`, and `staging-shop.example.com` for `shop.example.com`. Behind Cloudflare keep the name one level below your domain, as suggested: Cloudflare's free certificate covers no deeper name.
- **The password.** Every page and file of the copy asks for it, with the user `staging`. It is 12 to 128 characters. KiwiPanel keeps only its hash, so it cannot show it again: save it.
- **The plan.** A copy counts as a website, a domain and a database in the owner's plan. When the plan is full, the card says so before you press anything.
- **Live keys.** The database is copied whole, so the copy holds the site's live keys. Payment gateways can charge real cards, a mail plugin that sends by itself still sends, and other services' API keys still work. Switch them off, or to test mode, on the copy before you test with them.
- **A busy site.** The database is read first and the files after: an order or upload that arrives during the copy may be in one and not the other.

## What making a copy does

The steps appear on the card:

1. **Check production and the copy's name.**
2. **Make the copy's website**: an ordinary website of the same owner, with the same PHP version and its own Linux user and database.
3. **Put the copy behind its password**, and prove it is closed, before anything is copied into it.
4. **Check the copy's domain reaches this server.** This works behind Cloudflare.
5. **Issue the copy's certificate.** The copy always runs on `https://`.
6. **Copy production into it**: the database, then the files. The copy gets its own `wp-config.php` (its own database login and new login keys), and every address of the site is replaced by the copy's.

Production is only read: nothing on it changes. If any step fails, the copy is removed whole and the card says why.

On the copy:

- WordPress sends **no mail**, even through mail plugins that replace WordPress's mailer;
- WordPress's **scheduled tasks are off** (`DISABLE_WP_CRON`);
- it is **hidden from search engines**;
- `WP_ENVIRONMENT_TYPE` is `staging`, and the object cache is not shared with production.

### What is never copied

- production's `wp-config.php` (the copy gets its own);
- WordPress's maintenance flag `.maintenance`;
- the caches `wp-content/cache/`, `wp-content/litespeed/` and `wp-content/upgrade/`, and `wp-content/debug.log`;
- the cache drop-ins `wp-content/object-cache.php` and `wp-content/advanced-cache.php`;
- anything mounted inside the website.

## The two users of the password protection

The copy is behind the website's [password protection](/website/password-protection/) from its first moment, with two users:

- `staging`: yours, with the password you chose;
- `kiwipanel`: KiwiPanel's own, used to check the copy stays closed. Its password changes at every refresh.

If someone removes the copy's password protection, both cards say "This copy is open to anyone". Set a new password (below) to put the protection back. A refresh waits until then.

## Refresh from production

**Refresh the copy** on production's Staging card (or **Refresh from production** on the copy's own page) replaces the copy's files and database with production's as they are now. The steps:

1. **Check the copy is ready and behind its password.** A copy that is not gets nothing.
2. **Back up the copy**: a full backup, shown on the copy's Backups tab as **Before staging refresh**. The newest 3 are kept. Anything you changed on the copy is in it.
3. **Renew KiwiPanel's own password on the copy.**
4. **Copy production into it.** The copy answers "Briefly unavailable" while its database is replaced.
5. **Check the copy is still behind its password.**

Production's visitors notice nothing. Your password (user `staging`) does not change. Mail, scheduled tasks and indexing stay off on the copy.

If the refresh fails after it started writing into the copy, KiwiPanel puts the copy back from that backup by itself and the card says "Restored: …". If that fails too, the card names the backup to restore by hand from the copy's Backups tab.

## Change the copy's password

You cannot see the password again. On either side's Staging card, **Set a new password**, press **New** or type one, then **Save**. Only the user `staging` changes, and the copy stays behind its password meanwhile.

The new password is shown once in **The copy's sign-in** box, with **Copy**. Save it, then press **I've saved it**.

## Remove a copy

Delete the copy's website: **Websites**, the copy, **Delete**. Production stays as it is. The copy waits in [Recently deleted](/website/recently-deleted/) like any website.

When production itself is deleted, its staging copy goes with it to Recently deleted, and comes back with it when production is restored.

## Who can do this

Whoever the WordPress Toolkit allows on the site: administrators on every WordPress site, and the website's owner on their own sites while **Website owners see the WordPress Toolkit** is on. An owner also needs **App installer** in their plan. Demo accounts cannot make, refresh or change a copy.

## Troubleshooting

| Message | What to do |
|---|---|
| "the domain does not resolve" | Add the copy's A (or AAAA) record, wait a minute, try again. |
| "the domain is answered by another server" | The copy's name points elsewhere. Fix its DNS record. |
| "the domain resolves to an internal address" | Point the name at this server's public address. |
| "Cloudflare (or the proxy in front of this server) has no HTTPS certificate for this name" | Use a name one level below your domain, such as `staging-shop.example.com`, or turn the proxy off for this name. |
| "Cloudflare could not reach this server over HTTPS (526)" | Turn the proxy off for this name, or Always Use HTTPS off, until the copy exists. |
| "This site already has a staging copy." | One copy per site. Delete the old copy's website first. |
| "Your plan does not include the app installer, which staging copies are part of." | Ask an administrator to turn **App installer** on in your plan. |
| "Needs attention: the copy's .htaccess names production" | Production's `.htaccess` sends other names to production. Edit the copy's `.htaccess` in its file manager. |
| "the copy's password must be 12 to 128 characters" | Choose a longer password, or press **New**. |
