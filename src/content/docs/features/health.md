---
title: "Health Scan"
description: "Check the whole server in one scan: what System › Health Scan and kiwipanel check look at, how to read the result, support tokens, and the public /api/status address."
lastUpdated: 2026-12-12
---

The health scan checks the server in one go: KiwiPanel's own services and files, OpenLiteSpeed, MariaDB, the ports, the disk, the security settings, and whether your backups are working. Use it after installing, after an update, and whenever something seems wrong.

## Quick start

1. Open **System › Health Scan**. The scan starts by itself; results appear one by one, grouped by category.
2. Look at the red rows first. Each row says what it found in its details.
3. Fix what matters (see [Common failures](#common-failures)), then press **Re-scan**.

From a root shell, the same scan is:

```bash
kiwipanel check
```

## What it checks

About 60 checks, in these groups:

- **System**: the `kiwipanel` command and its configuration file, the tools website backups need (`tar`, `rsync`, `zstd`, `unzip`), disk use of `/`, `/var`, `/opt` and `/home`, memory, load, uptime, the public IP address and the CPU.
- **Services**: the panel, the agent, MariaDB, OpenLiteSpeed and Redis are running, and the **restart policy**: OpenLiteSpeed, MariaDB and Redis are set to restart by themselves after a crash (see [Self-Healing Services](/features/selfheal/)).
- **Network**: ports 80, 443, 8443 and 3306 are open by the right program, OpenLiteSpeed's WebAdmin port 7080 (if it listens at all) listens on 127.0.0.1 only, and the server can reach the internet and resolve names.
- **Filesystem**: KiwiPanel's folders under `/opt/kiwipanel` and `/var/log/kiwipanel` exist.
- **Security**: SSH settings, the firewall, fail2ban, pending updates, sudo rules, accounts with root's powers, world-writable folders, unexpected setuid files, and KiwiPanel's privilege boundary. See [Security checks](/features/security/).
- **KiwiPanel**: the panel's certificate (valid for more than 30 days, the right owner and modes), the certificate of the [panel address](/introduction/domain/) if you set one, the folder permissions, and the checks on your data listed below.
- **Software**: PHP and MariaDB versions that have reached their end of life.

The panel's scan also checks your data and KiwiPanel's background work. These checks read the panel's database, so they appear only in **System › Health Scan**, never in `kiwipanel check` or `/api/status`:

| Check | Fails when |
|---|---|
| `kiwipanel:panel_state_backup` | KiwiPanel's own daily backup failed, was never made, or is more than 36 hours old |
| `kiwipanel:database_backups` | A website database's scheduled backup failed twice in a row, or has not succeeded for twice its period |
| `kiwipanel:offsite_copies` | Off-server copies are failing, a copy failed its check, or backups are waiting to be copied. It gives the same verdict as the headline of **Backups › Off-server copies** |
| `kiwipanel:openlitespeed_update` | OpenLiteSpeed's check after a change found a problem, or its last update was not fully put back |
| `kiwipanel:storage_hard_limits` | Hard disk limits are on but the kernel does not apply them (passes while they are off) |
| `kiwipanel:linux_users` | The websites' Linux users in the panel and on the system do not match |
| `kiwipanel:orphan_vhosts` | A deleted website's web server configuration was left behind |
| `kiwipanel:alerts` | No alert channel is on, a channel stopped working, or alerts are paused. Comes with the release after v0.9.51 |

## Read the result

The top card shows how many checks passed, failed and ran, and a **Health Score**: the share of checks that passed. It reads **System Healthy** at 80 % or more, **Needs Attention** from 50 %, and **Critical Issues** below.

A score under 100 % is normal. A fresh server usually fails a few checks that are choices, not faults: SSH on port 22, SSH password login on, Redis not installed. Read the rows rather than the number.

Some checks pass with a note instead of a result, for example "cannot read sshd config". The panel's scan runs as the panel's own user, which cannot read everything root can. `kiwipanel check` runs as root; when the two disagree, believe `kiwipanel check`.

The **Release Verification** card says whether the running KiwiPanel was installed from a signed release. **Provenance Unavailable** is normal on a fresh install until the first update through the panel. See [Release verification](/features/update/#release-verification).

**Download JSON** (shown when the scan ends) gives the whole report as JSON.

The page does not refresh by itself. Press **Re-scan** to run it again.

## Common failures

| Row | What to do |
|---|---|
| `service:restart_policy` | A service would stay down after a crash. See [Self-Healing Services](/features/selfheal/#the-restart-policy-check) |
| `service:redis`: not installed | KiwiPanel does not install Redis. Ignore it unless you use Redis |
| `service:…`: stopped | Restart it on **System › Service Health** (or `systemctl start <unit>`), then read its log on **System › Logs** |
| `security:ssh_port`, `security:ssh_password_auth`, `security:ssh_root_login` | Choices, not faults. Change them on **Security › SSH Settings** once your SSH key works. See [SSH Keys and SSH Settings](/features/ssh/) |
| `security:firewall` | Turn the firewall on in **Security › Firewall**. See [Firewall](/features/firewall/) |
| `security:intrusion_prevention` | Start fail2ban. See [Fail2ban Management](/features/fail2ban/) |
| `security:pending_updates`, `security:reboot_required` | Apply updates on **Updates › System**, then reboot at a quiet time |
| `system:disk_usage` | It fails at 85 % used (70 % shows a warning in its details). See [Storage Monitoring](/features/monitorstorage/) and delete old backups on **Backups › This server** |
| `system:backup_tools` | Install the missing tools with your package manager; backups, restores and imports fail without them |
| `software:eol_status` | Move websites to a supported PHP version (see [PHP Version Management](/features/phpmanage/)), or plan a MariaDB upgrade |
| `kiwipanel:panel_state_backup` | See [KiwiPanel itself](/features/backup-restore/#kiwipanel-itself) |
| `kiwipanel:offsite_copies` | Open **Backups › Off-server copies**; it names the place and the problem. See [Off-server places](/backups/offsite-places/) |
| `kiwipanel:orphan_vhosts` | The details name the folder. Remove it with `kiwipanel repair vhosts --remove-leftover <name>` |
| `security:privilege_boundary` | KiwiPanel's protected files have the wrong owner or mode. See [Troubleshooting](#troubleshooting) |

## From the command line

Run as root:

```bash
kiwipanel check          # the scan, one line per check, then Release Verification
kiwipanel check --json   # the same as JSON, for scripts
```

`kiwipanel check` exits with an error when the score is below 50 %, so a script can test it. It works when the panel is down.

`kiwipanel check --fix` also tries a few repairs: it starts a stopped panel, MariaDB, Redis or OpenLiteSpeed, links `/usr/local/bin/kiwipanel` when the command is missing, creates missing KiwiPanel folders, and replaces a configuration file it cannot read with a minimal one (the old file is kept as `kiwipanel.toml.bak`).

:::caution[Use --fix with care]
`--fix` starts services you may have stopped on purpose. The folders it creates and the minimal configuration it writes belong to root, not to the panel, and that configuration does not hold your settings. If it replaced your configuration, put `kiwipanel.toml.bak` back and fix it by hand. Read the plain scan first, and fix what it reports yourself where you can.
:::

## Support tokens

A support token lets someone you trust read the full health report from outside, without an account on the panel. Use it when you ask for help, especially when you cannot log in.

A token lasts **4 hours**, then stops working by itself. There is one token at a time: making a new one replaces the old one.

**In the panel:** open **System › Health Scan**, go to the **Support Access Token** card and press **Generate Token**. The card shows the token and a **Full Status URL** to copy and send. **Revoke Token** ends it at once.

**From a root shell** (also when the panel is down):

```bash
kiwipanel support generate   # make a token and print its URL
kiwipanel support status     # show the current token and how long it has left
kiwipanel support revoke     # end it now
```

The URL is `https://<server>:8443/api/status?token=<token>`. Whoever has it sees the full report: every check with its details (paths, user names, the public IP address, firewall and SSH findings), the KiwiPanel version and the release verification. Send it only to the person who needs it, and revoke it when they are done.

The token is kept in `/opt/kiwipanel/meta/support_token.json`.

## The public status address

`/api/status` answers without logging in, so an uptime monitor can watch the server:

```bash
curl -k https://<server>:8443/api/status
```

(`-k` because port 8443 uses a self-signed certificate.)

**Without a token** it answers only counts: the status, the health score, the time, and how many checks passed in each category. No check names, details, paths or version.

```json
{
  "status": "degraded",
  "health_pct": 87,
  "timestamp": "2026-12-12T07:30:00Z",
  "categories": {
    "services": {"passed": 5, "total": 6},
    "security": {"passed": 14, "total": 18}
  }
}
```

`status` is `healthy` only when every check passed, `degraded` below 100 %, and `unhealthy` below 50 %. Since most servers fail a few checks by choice, most servers say `degraded`. Do not set an uptime monitor to expect `"healthy"`: watch for an answer at all, or for `health_pct` falling below the value your server normally has.

**With a token** it answers the full report, as described in [Support tokens](#support-tokens). Send the token in the `X-Support-Token` header rather than the URL where you can; addresses end up in logs and browser history:

```bash
curl -k -H "X-Support-Token: kiwi_sup_…" https://<server>:8443/api/status
```

A wrong or expired token gets `401` and `{"error": "Invalid or expired support token"}`.

The address answers each IP address at most 10 times a minute. Each request runs the scan, which takes a few seconds, so poll every few minutes, not every few seconds.

`/api/status` runs the same checks as `kiwipanel check`: the checks on your backups and data listed above are not in it.

## Who can do this

Every administrator can open **System › Health Scan** and see the support token card. Making and revoking a token needs an administrator who is not a demo account. The `kiwipanel` commands need root. Website owners have no access.

## Troubleshooting

| Problem | What to do |
|---|---|
| The page stays on "Scanning..." | The agent may not answer. Run `systemctl status kiwipanel-agent` and `kiwipanel check` from a root shell |
| `service:agent` fails | Start it with `systemctl restart kiwipanel-agent`, then look at `journalctl -u kiwipanel-agent -n 100` |
| `security:privilege_boundary` fails | Its details name the check that failed. `/opt/kiwipanel`, `/opt/kiwipanel/bin` and both binaries in it must be `root:root` and not writable by the panel. Do not change ownership under `/opt/kiwipanel` recursively: `config`, `data`, `logs` and `meta` belong to the panel |
| The panel and `kiwipanel check` disagree | The panel's scan cannot read everything; trust `kiwipanel check` (see [Read the result](#read-the-result)) |
| `/api/status` answers `429` | More than 10 requests a minute from one address. Poll less often |
| A support token gets `401` | It expired or was revoked. `kiwipanel support status` says which; make a new one |
| `port:8443` fails although the panel works | The panel listens on another port (`bind_port` in its configuration). The scan expects 8443 |
