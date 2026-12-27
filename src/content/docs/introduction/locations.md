---
title: "Locations"
description: "Where KiwiPanel keeps its programs, settings, websites, certificates, backups, logs and runtime state on the server, and what is safe to delete."
lastUpdated: 2026-12-26
---

This page lists the folders and files KiwiPanel uses on the server, what each one is for, and whether you may delete it.

:::tip[Two kinds of location]
**Code** lives under `/opt/kiwipanel` and is owned by root: the panel cannot rewrite its own programs. **Runtime state** lives in `/opt/kiwipanel/{config,data,logs,meta}`, `/var/lib/kiwipanel` and `/etc/kiwipanel`. Most permission questions come down to that split.
:::

## At a glance

| Path | What it holds |
|---|---|
| `/home/<owner>/<website user>/` | Each website's files and logs |
| `/home/kiwiweb/default_site/` | The page shown at the server's IP address |
| `/opt/kiwipanel/` | KiwiPanel's programs, settings, database and certificates |
| `/var/lib/kiwipanel/` | Backups, keys, upload area, journals, update state |
| `/etc/kiwipanel/` | Root-only secrets: the MariaDB passwords, off-server copy settings |
| `/run/kiwipanel/`, `/run/kiwipanel-www/` | The agent's and the panel's sockets |
| `/usr/local/lsws/` | OpenLiteSpeed itself |
| `/usr/local/bin/` | The `kiwipanel`, `kiwipanel-agent` and `kiwi` commands |
| `/var/log/kiwipanel/` | Panel, security, update and terminal logs |

## Websites

Every client has a home folder named after their panel username, and every website has its own Linux user, with a folder inside its owner's home:

```text
/home/<owner's username>/                # the owner's (client's) home
└── <website user>/                      # e.g. alice_example_com: the website's folder
    ├── public_html/                     # document root: your website's files
    ├── logs/                            # access.log, error.log, php_error.log
    ├── tmp/                             # temporary files
    └── app/                             # proxy websites only: your program
```

- A client named `alice` gets `/home/alice/`. The client's Linux account is `client_<id>` (its number in the panel), not the username.
- The **website user** is made from the owner's username (its first 6 letters) and the domain, such as `alice_example_com`. The website's page in the panel shows it.
- The website's folder is closed to every other website and every other client on the server. OpenLiteSpeed can pass through it to serve `public_html` and write `logs`, but cannot list it.
- A proxy website's program goes in `app/`, which only the website's user can open. See [Reverse Proxy](/website/proxy/).
- A static site may use another folder than `public_html`, chosen at creation.

**The default page.** `/home/kiwiweb/default_site/index.html` is what a visitor sees at `http://YOUR_SERVER_IP`, or at a domain that points here but belongs to no website.

<details>
<summary>Owners and modes of a website's folders</summary>

| Path | Owner | Mode |
|---|---|---|
| `/home/<owner>/` | `client_<id>` | `0751`: anyone can pass through by name, nobody can list it |
| `<website user>/` | the website user, group OpenLiteSpeed's (`nobody` on the Red Hat family, `nogroup` on Debian and Ubuntu) | `0710` |
| `public_html/` | the website user | `0755` |
| `logs/` | `nobody`, the website's group | `0770` |
| `tmp/` | the website user | `0750` |
| `app/` | the website user | `0700` |

KiwiPanel closes every website folder again a minute after its agent starts, and every day. A WordPress `wp-config.php` is kept `0600`.

</details>

## `/opt/kiwipanel`

```text
/opt/kiwipanel/
├── bin/          # the panel and agent programs
├── scripts/      # helper scripts run by root (mariadb, lsws, kiwi, ...)
├── templates/    # OpenLiteSpeed vhost templates
├── ssl/          # certificates: the panel's own, and each website's
├── config/       # kiwipanel.toml, and OpenLiteSpeed configuration under lsws/
├── data/         # the SQLite database, and update-backups/
├── logs/         # install.log and panel-managed logs
└── meta/         # passcode, support token, version, maintenance flag
```

:::caution[Only four folders are writable by the panel]
`bin`, `scripts`, `templates` and `ssl` are root's: a compromised panel cannot replace a program root runs. `config`, `data`, `logs` and `meta` belong to the panel's user (`kiwipanel:kiwisecure`) on purpose. Never run `chown -R` on `/opt/kiwipanel`.
:::

| Path | What it is |
|---|---|
| `config/kiwipanel.toml` | The panel's settings (port, database, mode). |
| `data/kiwipanel.db` | The panel's database: users, websites, settings. Back it up **with** `/var/lib/kiwipanel/panel-state/data.key`. |
| `data/update-backups/` | A checked copy of the database taken before each update. |
| `meta/passcode` | The passcode in the panel's address. Read it with `cat /opt/kiwipanel/meta/passcode`, change it with `kiwipanel passcode rotate`. |
| `meta/support_token.json` | A support token, while one is active (4 hours). |
| `ssl/panel/kiwipanel.crt`, `kiwipanel.key` | The self-signed certificate of `https://YOUR_SERVER_IP:8443`, valid 10 years. |
| `ssl/<domain>/` | A Let's Encrypt certificate (`cert.pem`, `privkey.pem`, `chain.pem`), dots in the domain written as `_`: `ssl/example_com/`. Websites' and [the panel's own domain](/introduction/domain/) alike. |
| `ssl/.acme/` | The Let's Encrypt account. |

## OpenLiteSpeed configuration

OpenLiteSpeed is installed in `/usr/local/lsws`. KiwiPanel changes its main file, `/usr/local/lsws/conf/httpd_config.conf`, in one place only, at the bottom:

```bash
# =========================================================
# KiwiPanel include (DO NOT REMOVE)
# =========================================================
include /opt/kiwipanel/config/lsws/config/kiwipanel.conf
```

Everything else KiwiPanel manages is under `/opt/kiwipanel/config/lsws/`:

```text
/opt/kiwipanel/config/lsws/
├── config/
│   ├── kiwipanel.conf        # includes the two files below
│   ├── virtualhosts.conf     # one virtualHost block per website
│   └── listeners.conf        # ports 80 and 443, one map line per website
└── vhosts/
    ├── KiwiPanel/vhconf.conf # the default page at the IP address
    ├── example-com/          # a website: its name is its domain, dots as hyphens
    │   └── vhconf.conf
    └── kiwipanel_panel/      # the panel's own domain, when one is set
        └── vhconf.conf
```

**Listeners.** `listeners.conf` moves HTTP to port 80 (OpenLiteSpeed's default is 8088) and adds HTTPS on 443. Requests for an unknown name go to the `KiwiPanel` default page; each website adds a `map` line with its domain and aliases:

```bash
listener HTTP {
    address *:80
    secure  0
    map KiwiPanel *
    map example-com example.com, www.example.com
}
```

The HTTPS listener's own certificate is the panel's self-signed one; each website with SSL brings its own in its `vhconf.conf`, chosen by the domain the browser asks for.

**Virtual hosts.** Each website is a block in `virtualhosts.conf` pointing at its folder under `vhosts/`:

```bash
virtualHost example-com {
    vhRoot         /opt/kiwipanel/config/lsws/vhosts/example-com
    configFile     /opt/kiwipanel/config/lsws/vhosts/example-com/vhconf.conf
    allowSymbolLink 1
    enableScript    1
    restrained      1
}
```

Its `vhconf.conf` holds the document root, the logs, PHP, rewrite rules, proxy settings and SSL. It is rendered from `/opt/kiwipanel/templates/lsws/` (one template per website type) and checked with `openlitespeed -t` before it is used.

:::caution[Edit through the panel, not by hand]
Every website change rewrites the website's `vhconf.conf` from the panel's records, so a hand edit is lost at the next save. A copy of each file is kept before every change in `/var/lib/kiwipanel/vhconf-snapshots/`, and `kiwipanel repair vhosts` repairs a broken configuration.
:::

**The panel's own domain.** `kiwipanel_panel` is reserved (website names never contain `_`). Its document root and logs are in `/var/lib/kiwipanel/panel-vhost/` and it forwards to the panel's socket `/run/kiwipanel-www/panel.sock`. It exists only while an address is set under **Settings › Server**, **Identity** tab. See [The Panel at Your Own Domain](/introduction/domain/).

## `/etc/kiwipanel`

Root-only. The panel can read only what the agent gives it.

| File | What it is |
|---|---|
| `secrets.env` | The MariaDB root password and the password of KiwiPanel's own MariaDB account, written by the installer. |
| `offsite.json`, `offsite-places.json` | Off-server copy settings, with the providers' keys. Present once [off-server copies](/backups/offsite-places/) are set up. |

:::danger[Never edit or share `secrets.env`]
Changing a value here without changing it in MariaDB breaks every database operation the panel performs.
:::

## `/var/lib/kiwipanel`

Runtime state of the panel, the agent, the installer and the updater. Only `panel-state` and `uploads` are written by the panel; everything else is written by root.

```text
/var/lib/kiwipanel/
├── panel-state/              # csrf.key, data.key, last_check
├── rescue/                   # token.sha256: the rescue token's hash (below)
├── uploads/                  # files being uploaded through the browser
├── backups/                  # every local backup (below)
├── backup-runs/              # each website backup's temporary folder
├── offsite/                  # off-server copies: records, encryption state, this server's SFTP key
├── tools/                    # the pinned rclone, for off-server copies
├── shared-tools/             # the pinned WP-CLI, run by websites' own users
├── migrate/                  # server moves: records, the outbox of a direct move
├── staging-work/             # WordPress staging copies while one is made
├── maintenance/              # maintenance flags the agent set while a job runs
├── rollback/                 # the undo of a firewall, SSH or kernel settings change
├── storage/                  # disk hard limits
├── cron/                     # cron jobs' scripts and run history
├── php-cli/                  # the PHP settings cron jobs run with
├── panel-vhost/              # the panel's own domain (only while one is set)
├── vhconf-snapshots/         # copies of OpenLiteSpeed files before each change
├── provisioning-operations/  # journals of website and database creation
├── ols-update/               # OpenLiteSpeed update state and its way back
├── terminal-bin/             # the commands a website terminal may run
├── install.d/                # installer state
├── watchdog/                 # reserved, empty today
├── update/                   # KiwiPanel update state
└── vhconf-CRITICAL           # present only when an OpenLiteSpeed file is found broken
```

`cron/` and `php-cli/` come with v0.9.52, with [cron jobs](/website/cron/).

:::note[Some folders appear only after first use]
Folders such as `backups/`, `offsite/`, `tools/`, `shared-tools/`, `migrate/`, `staging-work/`, `panel-vhost/`, `ols-update/`, `provisioning-operations/`, and the file `vhconf-CRITICAL`, do not exist on a fresh server until the feature that needs them runs.
:::

<details>
<summary>Owners and modes</summary>

- `/var/lib/kiwipanel/` itself is `root:kiwisecure 0751`. The "other" execute bit lets website terminal users pass through to `terminal-bin/` without being able to list the folder.
- `panel-state/` and `uploads/` belong to `kiwipanel:kiwisecure`. `watchdog/` too.
- `rescue/`, `offsite/`, `tools/`, `migrate/`, `provisioning-operations/`, `ols-update/`, `install.d/`, `maintenance/` and `rollback/` are `root 0700`.
- `shared-tools/` and `terminal-bin/` are `root:root 0755`: websites' users read them, only root writes.
- `update/` is `root:kiwisecure 0750`; the panel reads its status. `update/trusted/` is `root:root 0700` and holds the verified update files.

</details>

### The rescue token

The [rescue token](/features/rescue-token/) unlocks root-level changes in the panel: root's SSH keys, SSH Settings, the firewall's on/off switch, and the rescue terminal and file manager ([full list](/features/rescue-token/#what-needs-it)).

| Path | What it is |
|---|---|
| `/var/lib/kiwipanel/rescue/token.sha256` | The token's SHA-256, one line of 64 hex characters, **never the token itself**. Readable by root only. |

The token itself is stored nowhere: it is shown once, at the end of the installation or by `kiwipanel rescue-token rotate`, which makes a new one. `kiwipanel rescue-token status` says whether one is set.

:::note[Never in `meta/`]
The hash is kept away from `/opt/kiwipanel/meta` on purpose: the panel can write that folder, so a taken-over panel could replace a hash kept there with one of its own.
:::

KiwiPanel's own backups do not hold this file: after `kiwipanel panel restore` on a new server, make a token there with `kiwipanel rescue-token rotate`.

### Backups

```text
/var/lib/kiwipanel/backups/
├── websites/
│   ├── <website id>/                # backup_<id>_<time>_<scope>.tar.zst + .meta.json
│   └── runs/                        # the status of each backup and restore
├── mariadb/                         # database backups: backup-<id>.sql + .json
│   └── import/                      # root-only drop folder for imported dumps
├── panel/                           # KiwiPanel's own state: panel-<time>.tar.zst
└── brought-back/panel/              # KiwiPanel copies brought back from a place (kept 7 days)
```

All of it is root's and is managed on the **Backups** pages. A differential backup's name ends with `_d` and the time of the full backup it needs. A website's undo point after a restore (`.pre_restore_<time>/`) lives in its `websites/<id>/` folder. See [Backups and Restore](/features/backup-restore/).

:::caution[A KiwiPanel copy holds every secret]
`backups/panel/` holds the panel's database **with** `data.key` and the MariaDB root password. No page can download it; restore it with `kiwipanel panel restore` (or `kiwipanel-agent state restore` when that binary is broken).
:::

### What is safe to delete

| Path | Safe to delete? |
|---|---|
| `panel-state/data.key` | **Never.** It encrypts the stored database passwords; without it they are lost for good. Back it up with `kiwipanel.db`. |
| `panel-state/csrf.key` | Yes. Open forms are refused until reloaded; a new key is made. |
| `panel-state/last_check` | Yes. Only forces the next update check. |
| `uploads/` | When no upload is running. |
| `backups/` | Only through the **Backups** pages, which keep the rules of what must stay (before-delete and safety copies). |
| `backup-runs/`, `staging-work/` | Not needed: the agent empties them itself when it starts. |
| `offsite/` | No. It holds the proof of which copies were read back, the encryption state, and the SSH key an SFTP place knows. |
| `tools/` | Yes. rclone is downloaded again at the next use. |
| `shared-tools/` | Yes, when no app install runs. WP-CLI is downloaded again there. |
| `migrate/` | Not while a move runs, to or from this server. |
| `maintenance/` | Yes, when no job runs. A record left there only means its website's flag is cleared at the agent's next start. |
| `rollback/` | Not while a firewall, SSH or kernel settings change waits for you to confirm it. |
| `cron/` | No. Every cron job runs from it. |
| `panel-vhost/` | Only by removing the address in **Settings › Server**, **Identity** tab. |
| `vhconf-snapshots/` | Old snapshots, yes; they are only a way back. |
| `provisioning-operations/` | **No.** Website and database creation recovers from it after a crash. |
| `ols-update/` | Not while an OpenLiteSpeed update could still need its way back. |
| `install.d/`, `update/trusted/` | **No.** |
| `vhconf-CRITICAL` | Only after repairing the configuration, or the dashboard warning goes quiet while the problem stays. |

## Elsewhere on the server

| Path | What it is |
|---|---|
| `/etc/systemd/system/kiwipanel.service`, `kiwipanel-agent.service`, `kiwipanel-update.service`, `kiwipanel-update.path` | KiwiPanel's services. |
| `/etc/systemd/system/<OpenLiteSpeed or MariaDB unit>.service.d/kiwipanel-restart.conf` | Restarts OpenLiteSpeed and MariaDB after a crash. |
| `/etc/systemd/system/kiwi-cron-*` | One timer and service per [cron job](/website/cron/) (comes with v0.9.52). |
| `/etc/logrotate.d/kiwi_<website>` | Rotates a website's `php_error.log`. `kiwi_ols` rotates OpenLiteSpeed's global PHP error log. |
| `/etc/security/limits.d/kiwi_<user>.conf` | Process and open-file limits of each Linux user KiwiPanel makes for a client or a website. |
| `/etc/ssh/sshd_config.d/00-kiwipanel.conf` | SSH settings changed on **Security › SSH Settings**, where they win over the others. |
| `/etc/fail2ban/jail.d/kiwipanel.local` | The Fail2ban `sshd` jail. See [Fail2ban](/features/fail2ban/). |
| `/etc/ssh/kiwipanel-move/`, `/etc/ssh/sshd_config.d/10-kiwipanel-move.conf` | Only during a [direct move](/migrate/direct-move/) away from this server: the `kiwimove` account's key and its read-only SFTP rules. |

## `/run`

Emptied at every boot and made again by the services:

| Path | What it is |
|---|---|
| `/run/kiwipanel/agent.sock` | The agent's socket: the only way the panel reaches root. Also `update.lock` and `recover.lock`. |
| `/run/kiwipanel-www/panel.sock` | The panel's socket for its own domain. OpenLiteSpeed and root can connect to it; a website's PHP cannot. |

## Commands

| Command | What it is |
|---|---|
| `/usr/local/bin/kiwipanel` | A small bash wrapper that checks and runs `/opt/kiwipanel/bin/kiwipanel` (passcode, support tokens, `panel backup`/`restore`, `repair`, ...). See [The kiwipanel command](/reference/cli/). |
| `/usr/local/bin/kiwipanel-agent` | A link to `/opt/kiwipanel/bin/kiwipanel-agent`. Started by systemd only. |
| `/usr/local/bin/kiwi` | The diagnostic tool, in bash: `kiwi status`, `kiwi logs`, `kiwi fix`, `kiwi inspect` (see [The kiwi command](/reference/kiwi/)). It works even when the panel does not; the agent writes it back at each start and every minute. |

## Logs

| Log | Where |
|---|---|
| KiwiPanel's installation | `/opt/kiwipanel/logs/install.log` |
| MariaDB's installation | `/var/log/kiwipanel-install.log` |
| Panel and agent services | `journalctl -u kiwipanel -u kiwipanel-agent` |
| Panel, security events, updates | `/var/log/kiwipanel/panel.log`, `security.log`, `update.log` |
| Changes to OpenLiteSpeed files | `/var/log/kiwipanel/vhconf-audit.log` |
| Website terminal sessions | `/var/log/kiwipanel/terminal/` |
| Restores of KiwiPanel itself | `/var/log/kiwipanel/state-restore.log` |
| A website | `<website folder>/logs/access.log`, `error.log`, `php_error.log` |
| OpenLiteSpeed | `/usr/local/lsws/logs/error.log` |

Most of these can also be read in the panel, under **System › Logs**. See [Logs](/features/log/).

## Who can do this

Everything on this page needs a root shell on the server. In the panel, administrators see what the pages show; nobody can browse these folders except the root administrator, through the rescue file manager (see [Rescue terminal and file manager](/system/rescue-terminal/)).

## Troubleshooting

| What you see | What to do |
|---|---|
| The panel cannot start after you changed ownership under `/opt/kiwipanel` | Put back root as the owner of `bin`, `scripts`, `templates` and `ssl`, and `kiwipanel:kiwisecure` on `config`, `data`, `logs` and `meta`. Never `chown -R` the whole tree. |
| `kiwipanel passcode show` prints no passcode | Read it with `cat /opt/kiwipanel/meta/passcode`. |
| A hand edit of a `vhconf.conf` disappeared | Every save in the panel rewrites it. Make the change in the panel. |

## Related

- [Installation](/introduction/install/)
- [The Panel at Your Own Domain](/introduction/domain/)
- [Updating KiwiPanel](/features/update/)
