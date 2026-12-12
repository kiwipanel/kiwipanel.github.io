---
title: "PHP Options"
description: "Choose which PHP settings appear on every website's PHP tab, and whether custom php.ini directives may be added there."
lastUpdated: 2026-12-12
---

**Settings › PHP Options** decides which PHP settings appear on each website's **PHP** tab, for the whole server.

## Quick start

1. Open **Settings › PHP Options**.
2. Turn off the settings you do not want shown on websites' PHP tabs. **Enable All** and **Disable All** under **Quick Actions** change every switch at once.
3. Decide whether **Custom php.ini directives** stays on.
4. Press **Save Options**. A message says "PHP option allowlist saved successfully".

Until someone saves this page, every setting is shown.

## The settings

| Card | Settings |
|---|---|
| **Resource Limits** | `memory_limit`, `max_execution_time`, `max_input_time`, `max_input_vars` |
| **File Upload** | `upload_max_filesize`, `post_max_size`, `max_file_uploads` |
| **Error Handling** | `display_errors`, `error_reporting`, `log_errors` |
| **Session** | `session.gc_maxlifetime`, `session.cookie_lifetime` |
| **Other** | `date.timezone`, `opcache.enable`, `short_open_tag`, `allow_url_fopen` |
| **Custom Directives** | **Custom php.ini directives**: the free text box on the PHP tab |

A website's PHP tab itself is described in [PHP Settings](/website/phpsetting/).

### Custom directives

With **Custom php.ini directives** on, the PHP tab has a box where other directives can be added, one per line, as `php_value`, `php_flag`, `php_admin_value` or `php_admin_flag`, a name and a value. The directives KiwiPanel sets itself (such as `open_basedir`, `disable_functions`, `expose_php`, `allow_url_include`, `error_log` and the session cookie settings) are refused there. Turn the box off if you do not want website owners to go beyond the list above.

## What the page does, and what it does not

The page **hides** fields. A setting turned off disappears from the PHP tab of every website, for owners and for administrators alike.

Keep these in mind:

- **It is not a hard lock.** The panel does not check this list when a PHP tab is saved, so a hidden setting can still be sent to the panel by someone who builds the request by hand.
- **A hidden setting loses its website value at the next save.** The PHP tab writes the website's PHP block again from the fields it shows. When an owner or administrator next presses **Save Changes** on a website's PHP tab, a setting hidden here is no longer in that block, and PHP uses the server's value for it (set on **Settings › Services**, the PHP version, **Configuration**).
- **Hiding the custom box removes custom directives at the next save** of a website's PHP tab, for the same reason.

So turn a setting off before websites change it, or check the websites that set it first.

What every website gets regardless of this page (the security directives on **Settings › PHP Security**, `open_basedir`) is described in [PHP Security](/features/phpsecurity/).

## Who can do this

Administrators. A demo account can look at the page but cannot save. Each save is recorded in the server's activity log.

## Troubleshooting

| Problem | What to do |
|---|---|
| A setting is missing from a website's PHP tab, for an administrator too | It is turned off here. Turn it on and save. |
| A website's value went back to the server's after a save | That setting is turned off here, so the PHP tab no longer sends it. Turn it on, set the value on the PHP tab again, then turn it off if you still want it hidden. |
| A website's custom directives disappeared | **Custom php.ini directives** is off here and the PHP tab was saved. Turn it on and add them again. |
| An OPcache size cannot be set on a website | It is server-wide: **Settings › Services**, the PHP version, **Configuration**. See [OPcache](/features/opcache/). |
