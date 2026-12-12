---
title: "Password protection"
description: "Ask visitors for a user name and password before they reach the whole website or one of its folders."
lastUpdated: 2026-12-12
---

Password protection (HTTP authentication) makes the browser ask for a user name and password before it shows the whole website or one of its folders. It is set on the website's **Settings** tab, card **HTTP Authorization**.

## Quick start

1. Open **Websites › your site › Settings**, then **HTTP Authorization**.
2. Under **Add Protected Directory**, enter:
   - **Directory Path**: `/admin` for a folder, or `/` for the whole site. It is relative to the website's document root.
   - **Username** and **Password**.
3. Press **Add**. The protection is applied to the web server before the page says it is done.
4. Open the folder in a private browser window: the browser asks for the user name and password.

## Protect the whole site or a folder

| Directory Path | What is protected |
|---|---|
| `/` | The whole website. |
| `/admin` | `/admin` and everything below it. |
| `/private/files` | That folder and everything below it. |

The path is made of letters, digits, `.`, `_`, `~` and `-` between slashes. Anything else is refused: "directory: use letters, digits, '.', '_', '~' and '-' between slashes, such as /admin or /private/files".

A folder can be protected before it exists: the protection applies as soon as the folder is made, for example by an upload.

When one protected folder is inside another (`/a` and `/a/b`), each keeps its own users: the users of `/a` do not get into `/a/b`.

## Users

To let several people in, add the same **Directory Path** again with another **Username** and **Password**. Each row of the table is one user of one folder.

| Field | Rule |
|---|---|
| **Username** | 1 to 64 characters: letters, digits, `.`, `_`, `@` and `-`. |
| **Password** | Required. KiwiPanel keeps only its hash, so it cannot show it again. To change a password, delete the row and add it again. |

To remove a user, press its delete button and confirm "Delete this HTTP authorization entry?". When the last user of a folder is removed, the folder is open again.

### Reserved user names

`kiwipanel-import` and `kiwipanel-trial` are KiwiPanel's own, used while it imports a website, and cannot be added.

A WordPress staging copy is protected with two users: `staging`, the one you use, and `kiwipanel`, the one KiwiPanel uses to check the copy. Do not delete `kiwipanel`: the copy cannot be refreshed from production without it. See [WordPress staging](/wordpress/staging/).

## What it covers

- **Never kept by a shared cache.** Pages and files behind the password are sent with `Cache-Control: private, no-store`, so Cloudflare or another proxy cache never keeps a copy it could show to someone without the password. A browser may still keep its own copy for the person who signed in.
- **It survives changes.** A Proxy Backend save, Force HTTPS and other changes that rewrite the website's web server configuration keep the protection.
- **It is applied, or nothing is saved.** If the web server does not take the change, nothing is saved and the page says "Not saved: the web server did not take the password protection, so nothing was changed. Try again."

:::note[Not through `.htaccess`]
OpenLiteSpeed applies only the rewrite rules of a `.htaccess`, never Apache directives (`Header`, `ExpiresByType`, `Order`/`Deny`, `AuthType`, `php_value`, `Options`). `AuthType` and `Require` lines in a `.htaccess` are ignored: use this card instead. See [.htaccess Check](/website/htaccess-check/).
:::

:::caution[Use HTTPS]
The browser sends the user name and password with every request. Over plain `http://` anyone on the way can read them. Issue a certificate and switch **Force HTTPS** on (see [SSL certificates](/website/ssl/)).
:::

## Who can do this

The website's owner and every administrator, with the same rules. A demo account cannot add or delete. The card is on PHP and static websites; a proxy website's **Settings** tab does not show it.

## Troubleshooting

| Symptom | Cause and what to do |
|---|---|
| "username: kiwipanel-import and kiwipanel-trial are KiwiPanel's own…" | Those names are reserved. Choose another. |
| "directory: use letters, digits, …" | The path holds a space or another character that is not allowed. |
| "Not saved: the web server did not take the password protection…" | The web server refused the change. Nothing was saved; try again. |
| The password is asked again and again, then refused | Check the user name and password; they are case-sensitive. The user must be listed for that exact folder. |
| A user of `/a` cannot open `/a/b` | `/a/b` is protected separately. Add that user to `/a/b` too. |
| No **HTTP Authorization** card | The website is a proxy website. |
