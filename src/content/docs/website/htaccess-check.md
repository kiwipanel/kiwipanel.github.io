---
title: ".htaccess Check and Convert"
description: "See which lines of a website's .htaccess OpenLiteSpeed applies, and copy its rewrite rules into the panel."
lastUpdated: 2026-12-12
---

Two tabs of a PHP website: **.htaccess Check** lists the lines of its `.htaccess` and how OpenLiteSpeed treats each, and **.htaccess Convert** copies its rewrite rules into the **Rewrite Rules** tab.

## First, what OpenLiteSpeed applies

OpenLiteSpeed applies only the rewrite rules of a `.htaccess`, never Apache directives (`Header`, `ExpiresByType`, `Order`/`Deny`, `AuthType`, `php_value`, `Options`). A changed document-root `.htaccess` is applied within about a minute (seconds when saved in the file manager). KiwiPanel's own rules (Rewrite Rules tab, WordPress hardening, Force HTTPS) live in the web server's configuration and win over the `.htaccess`.

So the lines that take effect are `RewriteEngine`, `RewriteBase`, `RewriteCond` and `RewriteRule`. Every other line is ignored without an error, whatever badge the check gives it.

:::caution[The check marks some ignored lines as Supported]
The check shows **Supported** for several Apache directives that OpenLiteSpeed does not apply from a `.htaccess`: `Header`, `RequestHeader`, `ExpiresActive`, `ExpiresByType`, `ExpiresDefault`, `Order`, `Allow`, `Deny`, `AuthName`, `AuthUserFile`, `php_value`, `php_flag`, `php_admin_value`, `php_admin_flag`, `Redirect`, `RedirectMatch`, `ErrorDocument`, `DirectoryIndex`, `AddType`, `AddHandler`, `SetEnv` and others. Trust the rule above, not the badge. The check will be corrected.
:::

What to use instead:

| In `.htaccess` | Use |
|---|---|
| `php_value`, `php_flag` | The website's **PHP** tab. |
| `AuthType`, `AuthUserFile`, `Require valid-user` | [**HTTP Authorization**](/website/password-protection/) on the website's **Settings** tab. |
| `Redirect`, `RedirectMatch` | A `RewriteRule` with `[R=301,L]`, in `.htaccess` or on the **Rewrite Rules** tab. |
| `ProxyPass` | The website's **Reverse Proxy** tab (see [Reverse Proxy](/website/proxy/)). |
| `Order`, `Deny from` | A `RewriteRule` with `[F]`, for example on `%{REMOTE_ADDR}`. |

## .htaccess Check

Open the website, then the **.htaccess Check** tab. It reads `.htaccess` in the website's document root and changes nothing. A website without the file says so.

Above the table, five counts: **Supported**, **Partial**, **Not supported**, **Ignored** and **Unknown**. Each line of the file (comments and blank lines left out) is one row:

- **Line** and **Directive**: where it is and its name.
- **Raw / Notes**: the line as written, with a note on lines that are not fully supported, often naming what to use instead.
- **OpenLiteSpeed**: the badge (**Supported**, **Partly**, **Not supported**, **Ignored**, **Unknown**).
- **Severity**: **High**, **Medium** or **Low**, on lines that are not fully supported.

**Unknown** is a name the check does not know, or a line it could not read. LiteSpeed Cache's `CacheLookup` and `CacheKeyModify` lines show as Unknown.

**Re-run check** reads the file again. **Convert to Rewrite Rules** opens the other tab.

## .htaccess Convert

This tab copies the `RewriteRule` lines of the `.htaccess`, each with the `RewriteCond` lines just before it, into the website's **Rewrite Rules** tab.

1. Open the **.htaccess Convert** tab. It shows a preview: **Will convert**, **Skipped** and **Failed**, and one row per line with its status and the reason.
2. Untick the rules you do not want.
3. Tick the box that says skipped lines stay in `.htaccess`, then click **Apply selected directives**.

The rules are added to the Rewrite Rules tab and applied at once. Nothing in `.htaccess` is changed: the converted lines stay there too, and the copy on the Rewrite Rules tab runs first. Once the website works, you can remove them from `.htaccess`, or leave them.

Every other line is **Skipped**: `RewriteEngine` and `RewriteBase` are not rules of their own, and Apache directives are not rewrite rules. A rule is also skipped when it uses `%{ENV:…}`, a back-reference above `$9` or `%9`, or the `[C]`, `[S=n]` or `[N]` flags, and every rule is skipped when a `RewriteCond` uses `[OR]` or more than 3 rules are chained (the page then says **Rewrite chain rejected**). A rule the panel cannot read is **Failed**.

Why convert rules that already work in `.htaccess`: they then live in the web server's configuration, where an application or a plugin that rewrites its `.htaccess` cannot remove them.

## Who can do this

The website's owner and administrators, on PHP websites only (static and proxy websites have no such tabs). Applying a conversion needs a plan that allows rewrite rules.

## Troubleshooting

| What you see | What to do |
|---|---|
| A line is **Supported** but has no effect | It is an Apache directive: OpenLiteSpeed ignores it in `.htaccess`. Use the table above. |
| A rule you just saved in `.htaccess` has no effect | Wait a minute, or save the file in the file manager. A rule on the Rewrite Rules tab for the same path runs first. |
| "This website has no .htaccess file in its document root" | Create `.htaccess` in `public_html` with the file manager, if you need one. |
| "Nothing to convert." | The file has no `RewriteRule` the converter can copy. |
| Apply fails saying the plan does not allow it | The owner's plan does not allow rewrite rules. An administrator can change the plan under **Users › Plans**. |
