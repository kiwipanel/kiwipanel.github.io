---
title: "PHP Version Management"
lastUpdated: 2026-12-12
---

Manage each installed PHP version for the whole server: its workers, extensions, php.ini values and LSAPI defaults. A website's own PHP values are on its **PHP** tab: see [PHP Settings](/website/phpsetting/).

## Quick start

1. Open **Settings › Services** and choose a PHP version (for example **PHP 8.4**).
2. Read the header: the version, a **Default** badge if new websites get it, and how many websites use it.
3. Change server-wide values on the **Configuration** tab and press **Save Configuration**. The version's PHP workers restart by themselves.
4. Open a website that uses this version and check that it works.

The page has six tabs: **Service**, **Extensions**, **Configuration**, **LSAPI Tuning**, **phpinfo** and **Logs**.

## See the workers and restart them

The **Service** tab shows the PHP binary, the number of running workers, the memory they use, the websites on this version, and a table of the worker processes.

**Restart Workers** (in the header) asks every worker of this version to restart gracefully: each one finishes its request, and OpenLiteSpeed starts new ones. Use it after you edit a php.ini file by hand.

**Activate Workers** is a different button, on **Updates › PHP Updates**. It is the step after a PHP update: see [Updating PHP](/features/update-php/).

## Extensions

The **Extensions** tab lists each extension with its status: **Installed**, **Built-in** (part of PHP, cannot be removed) or **Available**, with a **Custom** badge for one you added by name. Filter the list with **All**, **Installed**, **Available** or **Custom**.

- **Install** or **Remove** acts on the package `lsphpXY-<name>` (for example `lsphp84-redis`). The change applies to every website on this version.
- **Install Custom** (marked **Advanced**) installs a package by name after the `lsphpXY-` prefix. Use lowercase letters, digits, hyphens and underscores.
- Extensions that come with PHP itself (mbstring, iconv, xml, zip, bz2, zlib, openssl, sodium, bcmath on Debian and Ubuntu) cannot be installed or removed here.

:::caution[AlmaLinux and Rocky]
The tab installs and removes packages with `apt-get` only, so on AlmaLinux and Rocky Linux it cannot install or remove anything today. Install the package from a root shell with `dnf install --disableexcludes=main lsphp84-<name>`, then press **Restart Workers**. Managing extensions from the panel on every distribution is on the [roadmap](/roadmap/).
:::

### Extensions that do not exist on AlmaLinux and Rocky

LiteSpeed's packages for these systems depend on libraries the systems do not ship, so they cannot be installed at all:

- **mbstring**, **intl** and **imap**: not on AlmaLinux or Rocky 9 or 10.
- **gd** and **imagick**: not on version 9; they install on version 10.

On Debian and Ubuntu, `lsphpXY-common` already includes mbstring, xml, gd and zip. On AlmaLinux and Rocky the installer adds `lsphpXY-xml` for you. WordPress runs without mbstring, gd and intl, but some plugins need them: check a plugin's requirements before you pick these systems for it.

## Configuration: the version's php.ini values

The **Configuration** tab sets values for every website on this version. Use the form, or switch to **Raw Editor** to edit the file directly. The buttons are **Save Configuration** and **Save Raw Configuration**.

KiwiPanel writes the values to its own file, `00-kiwipanel.ini`, in the folder PHP reads extra ini files from. The page shows its path:

- AlmaLinux and Rocky: `/usr/local/lsws/lsphp84/etc/php.d/00-kiwipanel.ini`
- Debian and Ubuntu: `/usr/local/lsws/lsphp84/etc/php/8.4/mods-available/00-kiwipanel.ini`

When you save, KiwiPanel keeps a copy of the previous file, writes the new one, restarts the version's workers and reloads OpenLiteSpeed. Lines that load extensions (`extension`, `zend_extension`, `extension_dir`) and `auto_prepend_file` / `auto_append_file` are refused: install extensions on the **Extensions** tab.

A website's own value on its **PHP** tab wins over this file for that website.

### Defaults

KiwiPanel writes this file once for each PHP version, and never over a file that exists:

- `memory_limit` 128M, `max_execution_time` 30, `max_input_time` 60, `max_input_vars` 1000
- `upload_max_filesize` 2M, `post_max_size` 8M, `max_file_uploads` 20
- `display_errors` Off, `log_errors` On, `error_log` `/var/log/lsws/php_error.log`, `error_reporting` `E_ALL & ~E_DEPRECATED & ~E_STRICT`
- `session.gc_maxlifetime` 1440, `session.save_path` `/var/lib/php/sessions`
- `opcache.enable` 1, `opcache.memory_consumption` 128, `opcache.max_accelerated_files` 10000, `opcache.validate_timestamps` 1, `opcache.revalidate_freq` 2
- `date.timezone`: the server's timezone

Websites made by KiwiPanel set their own memory, upload and session values, so these defaults matter mostly for websites that do not. Each website's sessions are stored under its client's home, not in `/var/lib/php/sessions`.

### OPcache memory

`opcache.memory_consumption` is set here, never per website. Two limits apply when you save:

- One version may use at most 75 % of the server's memory, and never more than 2048 MB.
- All PHP versions that have websites share a budget: 20 % of the server's memory, at most 768 MB and at least 64 MB. The form shows it as **OPcache Budget (all PHP versions)**. A save over it is refused and names the total.

See [OPcache](/features/opcache/) for what to choose.

### Security & Disabled Functions

This card shows the version's `disable_functions` preset (Standard, Relaxed, None or Custom). The values that count are set on **Settings › PHP Security**, which writes its own file that PHP reads after this one. Change them there: see [PHP Security](/features/phpsecurity/). `expose_php`, `allow_url_include` and the disabled functions you change on this card are not saved.

## LSAPI Tuning

This tab holds how many PHP workers OpenLiteSpeed may start for a website on this version, their timeouts and their limits.

| Setting | Default |
|---|---|
| Max Connections | 10 |
| LSAPI Children | 10 |
| Init Timeout | 60 seconds |
| Keep-Alive Timeout | 15 seconds |
| Memory soft / hard limit | 2047 MB / 2047 MB |
| Process soft / hard limit | 200 / 250 |

- **Save Defaults** stores the values for this version.
- **Apply to All Websites** writes them into every website on this version, after a confirmation.

:::caution[Today's behaviour]
- New websites do not use the saved defaults yet: they get 10 connections, 10 children, process limits 200 / 250 and a memory limit from the website's own PHP memory.
- **Apply to All Websites** writes the websites' configuration without checking it with OpenLiteSpeed and without reloading it. The new values apply at OpenLiteSpeed's next reload or restart. **Restart Workers** does not reload OpenLiteSpeed.
:::

## phpinfo and Logs

- **phpinfo** shows PHP's own report for this version, as the `php` command sees it, with a filter and **Expand all** / **Collapse all**. It reads the same ini files as the websites, but not a website's own values.
- **Logs** shows the last lines of this version's log, or OpenLiteSpeed's `stderr.log` when the version has none. PHP's error messages go to `/var/log/lsws/php_error.log`, and each website's to `logs/php_error.log` in its folder.

## Add or remove a PHP version

**Settings › Applications** lists PHP 8.1 to 8.5 under **Development**. Its **Install** and **Uninstall** buttons do not work today; install a version from a root shell as shown in [Applications](/settings/applications/). A version needs LiteSpeed's packages:

- Debian and Ubuntu: `lsphpXY`, `-common`, `-mysql`, `-curl`, and for 8.4 and older also `-imap`, `-intl`, `-pgsql`, `-sqlite3`, `-tidy`.
- AlmaLinux and Rocky: `lsphpXY`, `-common`, `-mysqlnd`, `-process`, `-xml`, and for 8.4 and older also `-pgsql` and `-tidy`.

The installer sets up PHP 8.5, 8.4 and 8.3. A new version gets KiwiPanel's ini files within about a minute. Before removing a version's packages, move its websites to another version.

## Who can do this

Administrators. A demo account can look but not change anything.

## Troubleshooting

| Problem | What to do |
|---|---|
| A saved value does not show on a website | The website's own **PHP** tab sets a value for it. Change it there. |
| `disable_functions` or `expose_php` did not change | Set them on **Settings › PHP Security**. |
| "OPcache budget exceeded" | Lower OPcache on another PHP version first, or choose a smaller value. |
| An extension does not install on AlmaLinux or Rocky | Use `dnf install --disableexcludes=main lsphpXY-<name>` as root. mbstring, intl and imap do not exist there. |
| A php.ini edited by hand is not used | Press **Restart Workers**. |
| phpinfo shows a different value from a website | phpinfo does not see a website's own values. Use the website's **PHP** tab and its **Verify** button. |
