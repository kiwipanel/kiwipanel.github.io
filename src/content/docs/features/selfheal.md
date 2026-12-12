---
title: "Self-Healing Services"
description: "How KiwiPanel brings OpenLiteSpeed, MariaDB and the other services back after a crash, what System › Service Health shows, and what it never restarts."
lastUpdated: 2026-12-12
---

KiwiPanel brings the server's services back by itself when they crash or stop answering, and shows their state on **System › Service Health**. You do not have to set anything up.

## How it works

Two things restart services, and each covers what the other cannot:

- **systemd** restarts OpenLiteSpeed, MariaDB and Redis 5 seconds after a crash. The installer sets this up. It works even when KiwiPanel itself is down.
- **The watchdog**, part of KiwiPanel, checks every service every 30 seconds and restarts one that is running but does not answer, or that systemd has given up on.

## System › Service Health

The page lists every watched service and refreshes every 30 seconds (**Refresh** does it at once).

| Column | What it shows |
|---|---|
| **Systemd** | systemd's state: `active`, `inactive`, `failed`, `activating`… |
| **Health Probe** | Whether the service answers |
| **Circuit Breaker** | **OK**, or tripped: the watchdog stopped trying (hover for the reason) |
| **Auto Heal** | Whether the watchdog may restart this service |
| **Heal Count** | Restarts by the watchdog since the panel started |
| **Uptime** | Time since the service last started |
| **Actions** | Restart the service, reset the circuit breaker, or **Configure →** |

Each restart asks you to confirm first.

## What is watched

| Service | How the watchdog tells it works |
|---|---|
| OpenLiteSpeed | It answers on `http://localhost:80/` |
| MariaDB | It answers a connection on port 3306 |
| Redis | It answers on port 6379 |
| PHP (each installed version) | Its binary runs and its workers are not failing (see [PHP](#php)) |
| SSH | It answers on port 22 |
| Firewall (firewalld or ufw), fail2ban, cron | systemd says it is active |
| KiwiPanel agent | The panel can reach it. Watched only: the watchdog restarts services through the agent, so it cannot restart the agent itself. systemd restarts the agent after a crash |

A service that is not installed is not listed.

## What is restarted, and when

- **A crash.** systemd restarts OpenLiteSpeed, MariaDB or Redis after 5 seconds. For the other services, the watchdog sees the crash (a service that goes `failed`, or `inactive` right after running) and restarts it.
- **Running but not answering.** After 3 failed checks in a row, the watchdog restarts the service.
- **systemd gave up.** After 5 crashes in 5 minutes systemd stops restarting a service and marks it `failed`. The watchdog still restarts it, after 3 failed checks in a row.

The watchdog waits at least 30 seconds between two restarts of the same service, and longer after each failed one (1 s, 5 s, 30 s, then 5 minutes). If restarting fails 5 times in 2 minutes, its **circuit breaker** trips and it stops trying until you press **Reset** (the shield button). Fix the cause first.

After a reboot, the watchdog waits up to 2 minutes for the system to finish starting before it restarts anything.

## What is never restarted

- **A service someone stopped.** A service stopped with `systemctl stop` or the panel stays stopped: neither systemd nor the watchdog restarts an `inactive` service. To keep a service down, just stop it.
  On Debian, a stopped OpenLiteSpeed can end up `failed` rather than `inactive`, and the watchdog restarts a `failed` service. To keep OpenLiteSpeed down there, also turn its **Auto Heal** off.
- **A service with Auto Heal off.** The watchdog still checks it and shows its state, but does not restart it. The **Restart** button still works. Turning Auto Heal off does not stop systemd from restarting it after a crash.
- **A service that changes state very often.** More than 5 state changes in 2 minutes is treated as a loop; the watchdog then relies on its checks and the circuit breaker instead.

## The restart-policy check

**System › Health Scan** checks that OpenLiteSpeed, MariaDB and Redis will be restarted after a crash (the row `service:restart_policy`). It fails when:

- a service has no restart policy (`Restart=no`),
- systemd does not follow OpenLiteSpeed's process, so a crash would not be noticed,
- OpenLiteSpeed's PID file names another process, or OpenLiteSpeed has been starting for more than a minute.

The installer writes the policy as a small file beside each unit: `/etc/systemd/system/<unit>.d/kiwipanel-restart.conf`. `<unit>` is the unit's real name: `lshttpd.service` for OpenLiteSpeed on AlmaLinux, Rocky, RHEL and Ubuntu, `lsws.service` on Debian, and `mariadb.service` for MariaDB. A server installed before this policy existed has none: add it as shown in [Troubleshooting](#troubleshooting).

To see what systemd uses:

```bash
systemctl show lsws.service -p Id,Restart,RestartUSec,StartLimitBurst
systemctl show mariadb.service -p Id,Restart,RestartUSec,StartLimitBurst
```

You should see `Restart=on-failure`, `RestartUSec=5s` and `StartLimitBurst=5`.

## Alerts

With alerts set up in **Settings › Notifications**, KiwiPanel tells you when:

- a service **keeps dying**: it stopped and was restarted 3 or more times in the last hour, systemd's own restarts included;
- a service **is down and was not brought back**: the circuit breaker tripped and the service is still down;
- the restart-policy check fails: a service will not restart by itself after a crash.

An alert is sent once it has lasted 10 minutes, so a single quick restart sends nothing. Alerts come with the release after v0.9.51.

## PHP

PHP has no systemd service: OpenLiteSpeed starts PHP workers when requests come. The page shows each PHP version as:

- **OLS Running**: workers are running;
- **OLS Available**: no workers right now, which is normal when the version has no traffic;
- **OLS Degraded**: workers keep failing, with the reason (OPcache out of memory, `memory_limit` reached, a crash, a missing extension, or a broken binary);
- **OLS Missing**: the PHP binary is gone.

For a degraded version the watchdog ends its workers and OpenLiteSpeed starts fresh ones. That clears most problems within a minute or two. It cannot repair a **broken or missing binary**: reinstall that PHP version (for example `apt install --reinstall lsphp84 lsphp84-common`, or `dnf reinstall lsphp84` on AlmaLinux, Rocky or RHEL).

PHP's error messages are on **System › Logs**, tab **PHP / LSPHP**. An empty tab is normal: PHP writes there only when something fails. The watchdog's own findings about PHP are in the **Agent Logs** tab: search for `binary health check`.

## Who can do this

Every administrator can open **System › Service Health**. Restarting a service, resetting a circuit breaker and switching Auto Heal need an administrator who is not a demo account. Website owners have no access.

## Troubleshooting

| Problem | What to do |
|---|---|
| The circuit breaker tripped | The service failed to restart 5 times in 2 minutes. Read its log (`journalctl -u <unit> -n 50`): a configuration error, a full disk or missing memory are the usual causes. Fix it, then press **Reset** |
| A service shows `failed` | The watchdog restarts it after 3 failed checks. To do it yourself: `systemctl reset-failed <unit>` then `systemctl start <unit>` |
| A service came back though Auto Heal is off | systemd restarted it after a crash. Stop it with `systemctl stop` to keep it down |
| The agent shows as down | Run `systemctl status kiwipanel-agent`. While it is down, the page cannot read the other services' state |
| `service:restart_policy` fails: no policy | Add the drop-in below, for OpenLiteSpeed |
| You want to see recent restarts | `journalctl -u "$(systemctl show -p Id --value lsws.service)" --since "24 hours ago" \| grep -iE "start\|exit\|kill"` |

To add OpenLiteSpeed's restart policy by hand:

```bash
unit=$(systemctl show -p Id --value lsws.service)
mkdir -p "/etc/systemd/system/${unit}.d"
cat > "/etc/systemd/system/${unit}.d/kiwipanel-restart.conf" << 'EOF'
# Installed by KiwiPanel — automatic restart on failure
[Unit]
StartLimitIntervalSec=300
StartLimitBurst=5

[Service]
TimeoutStopSec=30
Restart=on-failure
RestartSec=5
EOF
systemctl daemon-reload
```

On Debian, check `systemctl show -p Type,PIDFile "$unit"`. If it shows `Type=forking` and an empty `PIDFile=`, add these two lines under `[Service]`, then run `systemctl daemon-reload` and `systemctl reload "$unit"`:

```ini
PIDFile=/run/openlitespeed.pid
RemainAfterExit=no
```

For MariaDB and Redis, write the same file without `TimeoutStopSec=30` (MariaDB must be allowed to finish writing when it stops), beside the unit named by `systemctl show -p Id --value mariadb.service` or the Redis unit.

<details>
<summary>Why OpenLiteSpeed's policy has these extra lines</summary>

`TimeoutStopSec=30` stops a reboot or restart from waiting 5 minutes when it lands during a graceful reload. On Debian, OpenLiteSpeed's unit wraps its init script and systemd does not follow the server's process; the `PIDFile` and `RemainAfterExit=no` lines make systemd follow it, so it notices a crash. Never replace the unit file itself on Debian: the package deletes it at every upgrade. The drop-in survives.
</details>
