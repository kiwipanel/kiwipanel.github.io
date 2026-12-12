---
title: "PHP Security"
description: "The five layers that limit what a website's PHP can do, the disable_functions presets on Settings › PHP Security, and how to check what PHP really applies."
lastUpdated: 2026-12-12
---

KiwiPanel limits what a website's PHP can do with five independent layers. Each works on its own: if one is bypassed, the others still hold. All five are on by default for every PHP website.

## The layers at a glance

```
Layer 1: Own Linux user, closed folder  — each website's PHP runs as its own user; no other website can enter its folder
Layer 2: open_basedir                   — PHP may open files only under its client's home, /tmp and /usr/share/php
Layer 3: disable_functions              — no way to run a program from PHP (exec, system, proc_open, …)
Layer 4: Session hardening              — session cookies HttpOnly, Secure, strict mode
Layer 5: Header hardening               — PHP's version hidden, remote include() refused
```

No single measure is enough: a PHP bug can bypass `open_basedir`, an extension can bypass `disable_functions`. An attacker who takes over one website's PHP has to defeat all of them to reach another website.

## Layer 1: Own Linux user, closed folder

Each website runs PHP as its own Linux user (uid 10000 or higher), named from its owner's username and its domain:

```bash
ps -o user,uid,cmd -C lsphp
# <site A's user>   20005  lsphp
# <site B's user>   20006  lsphp
```

Each website's folder is `0710`, owned by its user, with OpenLiteSpeed's worker group (`nobody` on AlmaLinux and Rocky, `nogroup` on Debian and Ubuntu):

```
/home/client_1/                    client_1:client_1               0751   anyone may pass through by name, nobody may list it
├── <site A's user>/               <site A's user>:<worker group>  0710   closed to every other website and client
│   ├── public_html/
│   ├── logs/
│   └── tmp/
└── <site B's user>/               <site B's user>:<worker group>  0710
```

So site A's PHP cannot list, read or write site B's files, even when both belong to the same client. The website terminal and cron jobs run as the website's user too. KiwiPanel closes every website folder again a minute after its agent starts and once a day. A WordPress `wp-config.php`, which holds the database password, is kept at `0600`.

## Layer 2: open_basedir

PHP may open files only under the listed folders. The line is in the website's own configuration:

```
php_value open_basedir /home/client_1:/tmp:/usr/share/php
```

A website can only narrow it from `.user.ini` or `ini_set()`, never widen it.

| Path | Why |
|------|-----|
| `/home/client_<id>` | The client's home: all of this client's websites. Layer 1 keeps the websites apart inside it. |
| `/tmp` | Temporary files and uploads |
| `/usr/share/php` | System PHP libraries |

open_basedir is set per website only: **Settings › PHP Security** shows it as **Always On**, with no server-wide switch. On a website's **PHP** tab it can be turned off for that website, or folders added. The **Verify** button on that tab asks the website's PHP what it really applies: see [PHP Settings](/website/phpsetting/).

## Layer 3: disable_functions

Blocks functions in PHP itself. In PHP 8, calling a disabled function is a fatal "Call to undefined function" error, which `@` does not silence.

### Presets

**Settings › PHP Security** offers five presets, chosen for each PHP version: **Standard**, **Strict**, **Relaxed**, **None** and **Custom**.

**Standard** (the default) works with WordPress, Laravel, Joomla, Drupal and most PHP apps, and blocks every way to run a program:

| Category | Functions blocked |
|----------|------------------|
| Running programs | `exec`, `system`, `passthru`, `shell_exec`, `popen`, `proc_open`, `proc_close`, `proc_get_status`, `proc_nice`, `proc_terminate` |
| Process control | `pcntl_exec`, `pcntl_fork`, `pcntl_signal`, `pcntl_waitpid`, `pcntl_wexitstatus`, `pcntl_wifexited`, `pcntl_wifsignaled`, `pcntl_wifstopped`, `pcntl_wstopsig`, `pcntl_wtermsig`, `pcntl_alarm`, `pcntl_wait`, `pcntl_wifcontinued`, `pcntl_signal_dispatch`, `pcntl_get_last_error`, `pcntl_strerror`, `pcntl_sigprocmask`, `pcntl_sigwaitinfo`, `pcntl_sigtimedwait`, `pcntl_getpriority`, `pcntl_setpriority` |
| Links and chroot | `symlink`, `link`, `readlink`, `chroot` |
| Extensions, environment | `dl`, `putenv` |
| Settings | `ini_restore` |
| System log | `openlog`, `syslog` |
| IMAP | `imap_open` (can run a command through its mailbox argument) |

Standard does not block `chmod`, `chown`, `chgrp` or `ini_set()`: WordPress needs the first three to install, save permalinks, upload media and install plugins, and most applications need `ini_set()`. PHP runs as the website's own user, so `chmod` reaches only that user's files.

**Strict** is Standard plus `chmod`, `chown` and `chgrp`, for applications that never change file permissions. **WordPress does not work under Strict.**

**Relaxed** is for websites that run WP-CLI, Composer or Laravel Artisan from PHP. It blocks only `dl` and `pcntl_exec` to `pcntl_alarm`; running programs, `putenv` and links are allowed. A link still cannot point outside the website: `symlink()` respects open_basedir.

**None** blocks nothing. Only for a fully trusted, single-tenant server.

**Custom** is your own comma-separated list.

### One preset per PHP version

Each installed PHP version has its own preset, for example:

```
PHP 8.4 → Standard  (most websites)
PHP 8.3 → Relaxed   (websites that run WP-CLI or Composer from PHP)
```

A website gets the preset of the PHP version it runs. To give one website more, move it to a version with a looser preset. The website's **PHP** tab shows the list read-only.

The preset also applies to the `php` command in the website terminal. [Cron jobs](/website/cron/) are the exception: they run PHP with no disabled functions, because a cron job is already a program running as the website's user. Cron jobs come with v0.9.52.

### Where it lives

`disable_functions` is read only when PHP starts, so it cannot be set per website. KiwiPanel writes one file per PHP version, in the folder PHP reads extra ini files from:

```
/usr/local/lsws/lsphp84/etc/php.d/20-kiwipanel-security.ini                     (AlmaLinux, Rocky)
/usr/local/lsws/lsphp84/etc/php/8.4/mods-available/20-kiwipanel-security.ini    (Debian, Ubuntu)
```

A PHP version without this file gets the Standard one within about a minute of being installed, by the installer or by hand. KiwiPanel does not change a list you chose: only a save on **Settings › PHP Security** rewrites it.

## Layer 4: Session hardening

Written into each website's configuration from the server's defaults:

| Setting | Default | What it does |
|---------|---------|-------------|
| `session.cookie_httponly` | On | JavaScript cannot read the session cookie |
| `session.cookie_secure` | On | The session cookie is sent over HTTPS only |
| `session.use_strict_mode` | On | Session IDs the server did not issue are refused |
| `session.save_path` | `/home/client_<id>/tmp` | Session files stay in the client's home, not the shared `/tmp` |

## Layer 5: Header hardening

| Setting | Default | What it does |
|---------|---------|-------------|
| `expose_php` | Off | No `X-Powered-By: PHP/8.4.x` header |
| `allow_url_include` | Off | `include('http://…')` is refused |

Both are read only when PHP starts and live in the same file as `disable_functions`.

## Where you change them

On **Settings › PHP Security**, then **Save Defaults**:

- the `disable_functions` preset of each PHP version;
- `expose_php` and `allow_url_include`;
- the three session switches.

On a website's **PHP** tab: open_basedir for that website. See [PHP Settings](/website/phpsetting/).

| Change | Takes effect |
|--------|--------------|
| A preset, `expose_php` or `allow_url_include` | At once. Every PHP process restarts, so requests in progress may be cut for a second or two. |
| The session switches | For new websites at once; for an existing website when its PHP tab is next saved |
| A website's open_basedir | At once, for that website |

## Who can do this

Administrators change **Settings › PHP Security**. On a website's **PHP** tab, the website's owner and administrators can change open_basedir. A demo account can look but not change anything.

## Check it yourself

Press **Verify** on a website's **PHP** tab. From the website terminal:

```bash
php -r 'echo ini_get("disable_functions"), "\n";'   # the version's preset list
php -r 'exec("whoami");'                             # Fatal error: Call to undefined function exec()
```

The `php` command does not read the website's open_basedir or session lines: those apply to web requests only. From outside the server:

```bash
curl -sI https://example.com/ | grep -i x-powered-by   # no output: the version is hidden
```

## Known limits

- **No chroot.** **Settings › PHP Security** has an "Enable chroot for PHP processes" switch, on by default, and its text mentions a "Setup Chroot" button. Nothing applies the switch, and the button does not exist: website PHP is not chrooted today.
- **Sessions are shared by one client's websites.** `session.save_path` is the client's `tmp/`, so one website of a client could read another's session files.
- **Cloud metadata.** On a provider that answers on `169.254.169.254`, every website's PHP can read the server's metadata, which may include its SSH keys and the script it was created with.
- **Session switches reach existing websites only on their next save.** The page's text says websites can override them; they cannot.
- **The owner can turn open_basedir off** for their own website, and the extra folders are not checked.

## Troubleshooting

| Problem | What to do |
|---|---|
| WordPress shows "There has been a critical error" | The version's preset is probably Strict. Choose Standard. |
| WP-CLI or Composer fails when run from PHP | Choose Relaxed for that PHP version, or move the website to a version with Relaxed. |
| `X-Powered-By` still appears | Turn `expose_php` off and save; a proxy or CDN may also add the header. |
| A website reads files outside its home | Press **Verify** on its PHP tab. If open_basedir is not applied, save its open_basedir settings again. |
