---
title: "PHP Settings"
lastUpdated: 2026-12-12
---

Choose a website's PHP version and its own PHP values, such as its memory limit and upload size, on the website's **PHP** tab.

## Quick start

1. Open **Websites**, choose the website, then its **PHP** tab.
2. Change a value, for example `upload_max_filesize`.
3. Press **Save Changes**. The new value applies to the website's next requests.
4. Press **Verify** in the **PHP Configuration Summary** card to ask the website's own PHP what it applies.

The tab exists for PHP websites only. Proxy and static websites run no PHP.

## Change the PHP version

Pick a version in **Current PHP Version** and press **Save Changes**. Only the versions installed on the server are listed. The website's cron jobs that run `php` move to the new version too.

Test the website after a change of version: a plugin or theme may not support it.

## Change the website's PHP values

The values are grouped in cards: **Resource Limits**, **File Upload**, **Error Handling**, **Session** and **Other**. A new website made by KiwiPanel starts with `memory_limit` 256M, `max_execution_time` 300 and `upload_max_filesize` 64M; the other values start at the page's defaults (for example `post_max_size` 64M), and `date.timezone` is left unset.

- A value with the note "Not set for this website" is not in the website's configuration: PHP uses the version's server-wide value. Saving writes the value shown.
- `post_max_size` must be at least `upload_max_filesize`, or large uploads fail.
- `date.timezone` left unset uses the server's timezone.
- **Reset to Defaults** writes the page's defaults (256M memory, 30 seconds, 64M uploads) and removes your custom directives. The PHP version and open_basedir stay as they are. It cannot be undone, except by setting the values again.
- **View History** lists the earlier saves of this tab.

If OpenLiteSpeed refuses the new configuration, nothing changes and the page says "Not saved" with the reason.

### What you see depends on the server

An administrator chooses which of these settings appear on this tab, server-wide, on **Settings › PHP Options**. A setting turned off there is hidden on every website's PHP tab. All of them are shown until an administrator changes that list.

### Custom directives

The **Custom php.ini Directives** box takes one directive per line, in OpenLiteSpeed's form, not `name = value`:

```
php_value max_input_nesting_level 128
php_flag short_open_tag off
```

Use `php_value` for a value and `php_flag` for on or off. Names KiwiPanel manages itself are refused: `open_basedir`, `disable_functions`, `disable_classes`, `error_log`, `expose_php`, `allow_url_include`, `session.save_path` and the session cookie settings.

## What stays server-wide

Some PHP values are read only when PHP starts, so one website cannot have its own:

- **OPcache sizes** (`opcache.memory_consumption`, `opcache.max_accelerated_files`, `opcache.validate_timestamps`, `opcache.revalidate_freq`): set per PHP version on **Settings › Services**, see [PHP Version Management](/features/phpmanage/). Only `opcache.enable` can be turned on or off per website.
- **Disabled functions**, `expose_php` and `allow_url_include`: set per PHP version on **Settings › PHP Security**, see [PHP Security](/features/phpsecurity/). The **Disabled Functions** card on this tab shows them read-only.
- **Extensions**: installed per PHP version. The **Installed Extensions** card lists what this version has. Extension packages are named after the version, for example `lsphp84-redis` or `lsphp83-imagick`. A website owner asks the administrator to install one.

A website that needs a different preset or extension moves to a PHP version that has it.

## open_basedir: the website's folder limit

open_basedir lets the website's PHP open files only under its client's home, `/tmp` and `/usr/share/php`. It is on for every website, and set per website only: the website's configuration holds the line

```
php_value open_basedir /home/client_1:/tmp:/usr/share/php
```

A website can only narrow it, never widen it, from `.user.ini` or `ini_set()`.

In the **open_basedir Settings** card, untick **Use global open_basedir defaults** to turn it off for this website or to add **Extra Allowed Paths**, one per line. Press **Save open_basedir Settings**. Leave it on unless an application really needs a folder outside the home.

If the page shows a red alert, "This website's PHP is not limited to its own folder", the configuration does not hold the line yet: press **Save Changes**.

## Check what PHP really applies

The badges in **PHP Configuration Summary** are read from the website's configuration. **Verify** asks the website's PHP itself: KiwiPanel places a one-off file in `public_html`, requests it through the website's domain on the server, and removes it. The result says which open_basedir PHP applies and how many functions it disables.

If PHP does not apply the website's open_basedir, the result says so in red. Update that PHP version on **Updates › PHP Updates** (see [Updating PHP](/features/update-php/)), or save the open_basedir settings again.

## Who can do this

The website's owner and administrators can change the version, the values, the custom directives and open_basedir. The administrator chooses on **Settings › PHP Options** which settings appear. A demo account can look but not change anything.

## Troubleshooting

| Problem | What to do |
|---|---|
| A setting is missing from the tab | It is turned off on **Settings › PHP Options**. |
| The page says "Not saved" | OpenLiteSpeed refused the configuration. Check the custom directives you added. |
| Uploads fail without an error | Raise `post_max_size` to at least `upload_max_filesize`. |
| A white page after a change | Turn `display_errors` on for a moment, or read `logs/php_error.log` in the website's folder. Turn it off again afterwards. |
| An OPcache size cannot be set | It is server-wide: **Settings › Services**, the PHP version, **Configuration**. |
| A `php_admin_value` line seems ignored | Use `php_value` instead. LiteSpeed's PHP 8.5.12 ignored every `php_admin_value`; update PHP. |
| Verify says open_basedir is not applied | Update the PHP version, then press **Verify** again. |
