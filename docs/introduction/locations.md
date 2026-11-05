---
title: Locations
description: Where KiwiPanel keeps its programs, settings, websites, certificates, backups, logs and runtime state on the server, who may write to each place, and what is safe to delete.
---

# Locations

This page lists the folders and files KiwiPanel uses on the server, what each one is for, who writes to it, and whether you may delete it.

::: tip Two kinds of location
**Code** lives under `/opt/kiwipanel` and is owned by root: the panel cannot rewrite its own programs. **Runtime state** lives in `/opt/kiwipanel/{config,data,logs,meta}`, `/var/lib/kiwipanel` and `/etc/kiwipanel`. Most permission questions come down to that split.
:::

## At a glance

| Path | What it holds |
|---|---|
| `/home/client_<id>/<website user>/` | Each website's files and logs |
| `/home/kiwiweb/default_site/` | The page shown at the server's IP address |
| `/opt/kiwipanel/` | KiwiPanel's programs, settings, database and certificates |
| `/var/lib/kiwipanel/` | Backups, keys, upload area, journals, update state |
| `/etc/kiwipanel/` | Root-only secrets: the MariaDB passwords, off-server copy settings |
| `/run/kiwipanel/`, `/run/kiwipanel-www/` | The agent's and the panel's sockets |
| `/usr/local/lsws/` | OpenLiteSpeed itself |
| `/usr/local/bin/` | The `kiwipanel`, `kiwipanel-agent` and `kiwi` commands |
| `/var/log/kiwipanel/` | Panel, security, update and terminal logs |

## Websites

Every website has its own Linux user, inside its owner's home folder:

```text
/home/client_<owner id>/                 # the owner's (client's) home
└── <website user>/                      # e.g. alice_example_com
    ├── public_html/                     # document root: your website's files
    ├── logs/                            # access.log, error.log, php_error.log
    └── tmp/                             # temporary files
```

- The **website user** is made from the owner's name (up to 6 letters) and the domain, such as `alice_example_com`. The website's page in the panel shows it.
- The owner's home is `0751`, so other clients cannot list it; `public_html` is `0755` so OpenLiteSpeed can serve it; `logs` is `0770`, owned by OpenLiteSpeed's worker with the website's group.
- A static site may use another folder than `public_html`, chosen at creation.

**The default page.** `/home/kiwiweb/default_site/index.html` is what a visitor sees at `http://YOUR_SERVER_IP`, or at a domain that points here but belongs to no website.

## `/opt/kiwipanel`

```text
/opt/kiwipanel/
├── bin/          # root:root   the panel and agent programs
├── scripts/      # root:root   helper scripts run by root (mariadb, lsws, kiwi, ...)
├── templates/    # root:root   OpenLiteSpeed vhost templates
├── ssl/          # root        certificates: the panel's own, and each website's
├── config/       # kiwipanel   kiwipanel.toml, and OpenLiteSpeed configuration under lsws/
├── data/         # kiwipanel   the SQLite database, and update-backups/
├── logs/         # kiwipanel   install.log and panel-managed logs
└── meta/         # kiwipanel   passcode, tokens, version, maintenance flag
```

::: warning Only four folders are writable by the panel
`bin`, `scripts`, `templates` and `ssl` are root's: a compromised panel cannot replace a program root runs. `config`, `data`, `logs` and `meta` belong to `kiwipanel:kiwisecure` on purpose. Never run `chown -R` on `/opt/kiwipanel`.
:::

| Path | What it is |
|---|---|
| `config/kiwipanel.toml` | The panel's settings (port, database, mode). |
| `data/kiwipanel.db` | The panel's database: users, websites, settings. Back it up **with** `/var/lib/kiwipanel/panel-state/data.key`. |
| `data/update-backups/` | A checked copy of the database taken before each update. |
| `meta/passcode` | The passcode in the panel's address. Show it with `kiwipanel passcode show`, change it with `kiwipanel passcode rotate`. |
| `ssl/panel/kiwipanel.crt`, `kiwipanel.key` | The self-signed certificate of `https://YOUR_SERVER_IP:8443`, valid 10 years. |
| `ssl/<domain>/` | A Let's Encrypt certificate (`cert.pem`, `privkey.pem`, `chain.pem`), dots in the domain written as `_`: `ssl/example_com/`. Websites' and [the panel's own domain](./domain.md) alike. |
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

::: warning Edit through the panel, not by hand
Every website change rewrites the website's `vhconf.conf` from the panel's records, so a hand edit is lost at the next save. A copy of each file is kept before every change in `/var/lib/kiwipanel/vhconf-snapshots/`, and `kiwipanel repair vhosts` repairs a broken configuration.
:::

**The panel's own domain.** `kiwipanel_panel` is reserved (website names never contain `_`). Its document root and logs are in `/var/lib/kiwipanel/panel-vhost/` and it forwards to the panel's socket `/run/kiwipanel-www/panel.sock`. It exists only while an address is set under **Settings → Server → Identity**. See [The Panel at Your Own Domain](./domain.md).

## `/etc/kiwipanel`

Root-only. The panel can read only what the agent gives it.

| File | What it is |
|---|---|
| `secrets.env` | The MariaDB root password and the password of KiwiPanel's own MariaDB account, written by the installer. `root:root 0600`. |
| `offsite.json`, `offsite-places.json` | Off-server copy settings, with the providers' keys. `root 0600`. Present once [off-server copies](../features/backup_restore.md#off-server-copies) are set up. |

::: danger Never edit or share `secrets.env`
Changing a value here without changing it in MariaDB breaks every database operation the panel performs.
:::

## `/var/lib/kiwipanel`

Runtime state of the panel, the agent, the installer and the updater. Only `panel-state` and `uploads` are writable by the panel; everything else is written by root.

```text
/var/lib/kiwipanel/                  # root:kiwisecure 0751
├── panel-state/                     # kiwipanel  csrf.key, data.key, last_check
├── uploads/                         # kiwipanel  files being uploaded through the browser
├── backups/                         # root       every local backup (below)
├── offsite/                         # root 0700  off-server copies: records, this server's SFTP key
├── tools/                           # root 0700  the pinned rclone, for off-server copies
├── panel-vhost/                     # root       the panel's own domain (only while one is set)
├── vhconf-snapshots/                # root       copies of OpenLiteSpeed files before each change
├── provisioning-operations/         # root 0700  journals of website and database creation
├── ols-update/                      # root 0700  OpenLiteSpeed update state and its way back
├── terminal-bin/                    # root       the commands a website terminal may run
├── install.d/                       # root 0700  installer state
├── watchdog/                        # kiwipanel  reserved, empty today
├── update/                          # root       KiwiPanel update state; trusted/ is root-only
└── vhconf-CRITICAL                  # present only when an OpenLiteSpeed file is found broken
```

::: info Some folders appear only after first use
`backups/`, `offsite/`, `tools/`, `panel-vhost/`, `ols-update/`, `provisioning-operations/` and `vhconf-CRITICAL` do not exist on a fresh server until the feature that needs them runs.
:::

::: tip Why `0751`?
The "other" execute bit lets website terminal users pass through to `terminal-bin/` without being able to list the folder.
:::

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

All of it is root's and is managed on the **Backups** pages. A website's undo point after a restore (`.pre_restore_<time>/`) lives in its `websites/<id>/` folder. See [Backups and Restore](../features/backup_restore.md).

::: warning A KiwiPanel copy holds every secret
`backups/panel/` holds the panel's database **with** `data.key` and the MariaDB root password. No page can download it; restore it with `kiwipanel panel restore` or `kiwi restore`.
:::

### What is safe to delete

| Path | Safe to delete? |
|---|---|
| `panel-state/data.key` | **Never.** It encrypts the stored database passwords; without it they are lost for good. Back it up with `kiwipanel.db`. |
| `panel-state/csrf.key` | Yes. Open forms are refused until reloaded; a new key is made. |
| `panel-state/last_check` | Yes. Only forces the next update check. |
| `uploads/` | When no upload is running. |
| `backups/` | Only through the **Backups** pages, which keep the rules of what must stay (before-delete and safety copies). |
| `offsite/` | No. It holds the proof of which copies were read back, and the SSH key an SFTP place knows. |
| `tools/` | Yes. rclone is downloaded again at the next use. |
| `panel-vhost/` | Only by removing the address in **Settings → Server → Identity**. |
| `vhconf-snapshots/` | Old snapshots, yes; they are only a way back. |
| `provisioning-operations/` | **No.** Website and database creation recovers from it after a crash. |
| `ols-update/` | Not while an OpenLiteSpeed update could still need its way back. |
| `install.d/`, `update/trusted/` | **No.** |
| `vhconf-CRITICAL` | Only after repairing the configuration, or the dashboard warning goes quiet while the problem stays. |

## `/run`

Emptied at every boot and made again by the services:

| Path | What it is |
|---|---|
| `/run/kiwipanel/agent.sock` | The agent's socket: the only way the panel reaches root. Also `update.lock` and `recover.lock`. |
| `/run/kiwipanel-www/panel.sock` | The panel's socket for its own domain. `kiwipanel:<OpenLiteSpeed's group> 2750`, so OpenLiteSpeed and root can connect and a website's PHP cannot. |

## Commands

| Command | What it is |
|---|---|
| `/usr/local/bin/kiwipanel` | A small bash wrapper that checks and runs `/opt/kiwipanel/bin/kiwipanel` (passcode, support tokens, `panel backup`/`restore`, `repair`, ...). |
| `/usr/local/bin/kiwipanel-agent` | A link to `/opt/kiwipanel/bin/kiwipanel-agent`. Started by systemd only. |
| `/usr/local/bin/kiwi` | The diagnostic tool, in bash: `kiwi status`, `kiwi logs`, `kiwi fix`, `kiwi backup list`, `kiwi restore`. It works even when the panel does not; the agent rewrites it at each start. |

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

Most of these can also be read in the panel, under **System → Logs**.

## Related

- [Installation](./install.md)
- [The Panel at Your Own Domain](./domain.md)
- [Backups and Restore](../features/backup_restore.md)
- [Updating KiwiPanel](../features/update.md)
- [Website Terminal](../website/terminal.md)
