# PHP Security

KiwiPanel limits what a website's PHP can do with **five independent layers**. Each works on its own: if one is bypassed, the others still hold.

All five are **on by default**, for every PHP website, with nothing to configure.

*Updated on 2026-11-05.*

## The layers at a glance

```
Layer 1: Own Linux user, closed folder  — each website's PHP runs as its own user; no other website can enter its folder
Layer 2: open_basedir                   — PHP may open files only under its client's home, /tmp and /usr/share/php
Layer 3: disable_functions              — no way to run a program from PHP (exec, system, proc_open, …)
Layer 4: Session hardening              — session cookies HttpOnly, Secure, strict mode
Layer 5: Header hardening               — PHP's version hidden, remote include() refused
```

No single measure is enough on its own: a PHP bug can bypass `open_basedir`, an extension can bypass `disable_functions`. An attacker who takes over one website's PHP has to defeat **all** of them to reach another website.

A chroot jail exists in the code but is **not applied** today: see [Known limits](#known-limits).

---

## Layer 1: Own Linux user, closed folder

Each website runs PHP as its own Linux user (uid ≥ 10000), through OpenLiteSpeed's LSAPI suEXEC (`extUser` / `extGroup` in the website's vhost):

```bash
ps -o user,uid,cmd -C lsphp
# <site A's user>   20005  lsphp
# <site B's user>   20006  lsphp
```

A website's user is named from its owner's panel username and its domain (`helpers.BuildLinuxUsername`).

Each website's folder is `0710`, owned by its user, group OpenLiteSpeed's worker group:

```
/home/client_1/                    client_1:client_1   0751   anyone may pass through by name, nobody may list it
├── <site A's user>/               <site A's user>:<worker group> 0710   closed to every other website and client
│   ├── public_html/
│   ├── logs/
│   └── tmp/
└── <site B's user>/               <site B's user>:<worker group> 0710
```

The worker group is OpenLiteSpeed's (`nobody` on AlmaLinux and Rocky, `nogroup` on Debian and Ubuntu), read from its configuration.

So site A's PHP cannot list, read or write site B's files, even when both belong to the same client. OpenLiteSpeed's workers pass through by the group; the website terminal and cron run as the site's user too. The agent closes every website folder again a minute after it starts and once a day (an owner can reopen only their own folder). Until 2026-11-02 the folders were `0755` and one website's PHP could read its neighbours' `wp-config.php`.

---

## Layer 2: open_basedir

PHP may open files only under the listed folders. It is written into the website's vhost as `php_admin_value`, so neither `.user.ini` nor `ini_set()` can change it:

```
php_admin_value open_basedir /home/client_1:/tmp:/usr/share/php
```

| Path | Why |
|------|-----|
| `/home/client_<id>` | The client's home: all of this client's websites. Layer 1 keeps the websites apart inside it |
| `/tmp` | Temporary files and uploads |
| `/usr/share/php` | System PHP libraries (PEAR, Composer) |

On a website's **PHP** tab, an administrator can turn it off for that website or add extra folders (each one validated). This is the only security setting a website can change on its own.

A new website gets the line when it is created (since 2026-10-27; before, only after someone pressed Save on its PHP tab). The PHP tab reads the line from the vhost itself, so it shows what really applies.

---

## Layer 3: disable_functions

Blocks functions at PHP's engine level. In PHP 8, calling a disabled function is a fatal "Call to undefined function", which `@` does not silence.

### Presets

**Standard** (the default): works with WordPress, Laravel, Joomla, Drupal and most PHP apps, and blocks every way to run a program:

| Category | Functions blocked |
|----------|------------------|
| Running programs | `exec`, `system`, `passthru`, `shell_exec`, `popen`, `proc_open`, `proc_close`, `proc_get_status`, `proc_nice`, `proc_terminate` |
| Process control | `pcntl_exec`, `pcntl_fork`, `pcntl_signal`, `pcntl_waitpid`, `pcntl_wexitstatus`, `pcntl_wifexited`, `pcntl_wifsignaled`, `pcntl_wifstopped`, `pcntl_wstopsig`, `pcntl_wtermsig`, `pcntl_alarm`, `pcntl_wait`, `pcntl_wifcontinued`, `pcntl_signal_dispatch`, `pcntl_get_last_error`, `pcntl_strerror`, `pcntl_sigprocmask`, `pcntl_sigwaitinfo`, `pcntl_sigtimedwait`, `pcntl_getpriority`, `pcntl_setpriority` |
| Links and chroot | `symlink`, `link`, `readlink`, `chroot` |
| Extensions, environment | `dl`, `putenv` |
| Settings | `ini_restore` |
| System log | `openlog`, `syslog` |
| IMAP | `imap_open` (can run a command through its mailbox argument) |

Standard does **not** block `chmod`, `chown`, `chgrp` or `ini_set`. Until 2026-10-25 it blocked the first three, and WordPress then failed ("There has been a critical error") when it installed, saved permalinks, uploaded media or installed plugins. Blocking them protected little: PHP runs as the website's own user, so `chmod` reaches only that user's files, and `chown` to another user needs root. A server still on the old Standard list is moved to this one when the agent starts. `ini_set()` stays allowed because most CMSs need it; settings marked `PHP_INI_SYSTEM` stay locked regardless.

**Strict**: Standard plus `chmod`, `chown`, `chgrp`, for apps known never to change file permissions. **WordPress does not work under Strict.**

**Relaxed**: for sites that run WP-CLI, Composer or Laravel Artisan from PHP. It blocks only `dl` and the first eleven `pcntl_*` functions of the Standard list (`pcntl_exec` to `pcntl_alarm`); running programs, `putenv` and links are allowed. A link still cannot point outside the website: `symlink()` respects `open_basedir`, and OpenLiteSpeed serves with `restrained 1`. Laravel's `vlucas/phpdotenv` calls `putenv()` when it is available, which is why Relaxed allows it.

**None**: nothing blocked. Only for a fully trusted, single-tenant server.

**Custom**: your own comma-separated list.

The preset also applies to the `php` command (WP-CLI, Composer, Artisan in a terminal), which reads the same settings.

### One preset per PHP version

Each installed PHP version has its own preset, for example:

```
PHP 8.4 → Standard  (most sites)
PHP 8.3 → Relaxed   (sites that run WP-CLI or Composer from PHP)
```

A website gets the preset of the PHP version it runs; to give one website more, move it to a version with a looser preset. A website's **PHP** tab shows its version's list read-only.

### Where it lives

`disable_functions` is a `PHP_INI_SYSTEM` directive: PHP reads it only when an lsphp process starts, and OpenLiteSpeed's per-request `phpIniOverride` is too late for it. So KiwiPanel writes a drop-in ini per PHP version:

```
/usr/local/lsws/lsphp84/etc/php.d/20-kiwipanel-security.ini                     (AlmaLinux, Rocky)
/usr/local/lsws/lsphp84/etc/php/8.4/mods-available/20-kiwipanel-security.ini    (Debian, Ubuntu)
```

The folder is found by asking PHP itself (`lsphp -i`, "Scan this dir"), never assumed. Beside it, `00-kiwipanel.ini` holds the production defaults (error log on, memory limit).

**The ini is written for every PHP version that lacks one, whenever it appears** (2026-11-05). The agent writes the Standard ini for each installed version at its start, never over an existing one (that is the administrator's choice), and then looks every 30 seconds for a version that has none: a fresh install, which installs PHP after starting the agent, and a version added in **Settings → Applications** both get it within about a minute, and lsphp restarts to load it. Before, the agent looked only at its start, so a fresh server ran PHP with `exec()` and the rest enabled until the agent's first restart.

---

## Layer 4: Session hardening

Written into each website's vhost (`php_value`), from the global defaults:

| Setting | Default | What it does |
|---------|---------|-------------|
| `session.cookie_httponly` | On | JavaScript cannot read the session cookie (XSS) |
| `session.cookie_secure` | On | The session cookie is sent over HTTPS only |
| `session.use_strict_mode` | On | Session IDs the server did not issue are refused (session fixation) |
| `session.save_path` | `/home/client_<id>/tmp` | Session files under the client's home, not the shared `/tmp`: another client's websites cannot reach them. The websites of one client share this folder (see [Known limits](#known-limits)) |

---

## Layer 5: Header hardening

| Setting | Default | What it does |
|---------|---------|-------------|
| `expose_php` | Off | No `X-Powered-By: PHP/8.4.x` header (version fingerprinting) |
| `allow_url_include` | Off | `include('http://…')` is refused (remote file inclusion) |

Both are `PHP_INI_SYSTEM` and live in the same drop-in ini as `disable_functions`.

---

## Where you change them

**Settings → PHP Security** (server-wide, administrators):

- the `disable_functions` preset of each PHP version (Standard, Strict, Relaxed, None, Custom);
- `expose_php` and `allow_url_include`;
- the session hardening switches.

open_basedir is shown there as **Always On**: there is no server-wide switch for it.

**A website → PHP tab** (per website): open_basedir on or off, and extra folders. Everything else on that tab's security section is read-only and links to Settings → PHP Security.

## When a change takes effect

| Change | Takes effect |
|--------|--------------|
| A new website | Its vhost gets open_basedir, the session settings and the PHP tab's defaults at creation |
| A preset, `expose_php` or `allow_url_include` in Settings → PHP Security | At once: the ini of each PHP version is rewritten, lsphp processes are stopped so they restart with it, OpenLiteSpeed reloads |
| The session switches in Settings → PHP Security | For each existing website when its vhost is next written (its PHP tab's Save); new websites at once |
| A new PHP version (Settings → Applications, or the installer) | Within about a minute (the agent's 30-second look) |
| A website's own open_basedir (its PHP tab) | At once for that website |

---

## Check it yourself

The repository's audit page, `test/isolated_public.php`, shows what a website's PHP can really reach: other websites, system files, panel and database secrets, local services, cloud metadata, and every setting above. Upload it into a website's `public_html` (for example as `safe.php`), open it in a browser, then **delete it**.

A KiwiPanel website reads **95/100** (2026-11-05, AlmaLinux 9): 0 points lost to exposures; 5 to common trade-offs (outbound connections allowed −3, `ini_set()` enabled −2). On a provider that answers on the cloud metadata address, 85 (see below).

From the website's terminal, the `php` command reads the same ini (but not the vhost's open_basedir or session lines, which apply to web requests only):

```bash
php -r 'echo ini_get("disable_functions"), "\n";'   # the version's preset list
php -r 'exec("whoami");'                             # Fatal error: Call to undefined function exec()
```

And from outside the server:

```bash
curl -sI https://example.com/ | grep -i x-powered-by   # no output: the version is hidden
```

---

## Known limits

Found while checking this page against the code (2026-11-05); each is a separate item, not yet fixed:

- **No chroot.** The agent can jail a website's PHP with OpenLiteSpeed's `chrootPath` (`internal/agent/chroot.go`, `/v1/websites/setup-chroot`), and Settings → PHP Security has an "Enable chroot" switch, on by default. But nothing applies it: website creation sends no chroot to the agent, and no page calls `setup-chroot`. The switch is saved and has no effect. (Settings → PHP Security's text also mentions a "Setup Chroot" button on the PHP tab that does not exist.)
- **Sessions are shared by one client's websites.** `session.save_path` is the client's `tmp/`, not each website's own, so one website of a client could read another's session files. Layer 1 closes every other folder between those websites; this one is open by design of the path.
- **Cloud metadata.** On a provider that answers on `169.254.169.254` (Vultr, AWS, DigitalOcean, GCP), every website's PHP can read the server's metadata, which may include its SSH keys and the startup script it was created with. The audit takes 10 points. A firewall rule refusing that address to website users is planned.
- **Session switches reach existing websites only on their next vhost write** (table above). Settings → PHP Security's text says session settings can be overridden per website; they cannot.

---
