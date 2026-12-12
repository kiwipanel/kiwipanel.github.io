---
title: "Metrics, Processes and Network"
description: "Watch the server's CPU, memory, disk and load over time, see and stop running processes, and list the ports the server listens on."
lastUpdated: 2026-12-12
---

Three pages under **System** show what the server is doing right now: **Metrics** (resource use, live and over time), **Processes** (what runs) and **Network** (which ports are open).

## Quick start

- Something is slow: open **System › Metrics**, look at the circles and the chart, then at **Top Processes**.
- One process uses everything: open **System › Processes**, sort by **CPU%** or **MEM%**, and stop it if you must.
- You want to know what is reachable: open **System › Network** and look for the **Public** badge.

The other **System** pages have their own guides: [Health Scan](/features/health/), [Service Health](/features/selfheal/), [Rescue Terminal](/system/rescue-terminal/) (Terminal and File Manager), [Storage](/features/monitorstorage/), [Cron Jobs](/website/cron/) and [Logs](/features/log/).

## Metrics

**System › Metrics** has three parts.

**Resource Overview** shows circles for **CPU**, **RAM**, **Disk**, **Swap**, and the load average over **Load 1m**, **Load 5m** and **Load 15m**, with the number of cores. Each circle has a status: **Normal** under 50 %, **Moderate** from 50 %, **Warning** from 70 %, **Critical** from 85 % (for the load, the load divided by the number of cores). A **Network** line shows the traffic.

**System Resources Over Time** is a chart of **CPU %**, **I/O Wait %**, **Memory %** and **Disk %**. Choose the range:

| Button | Shows |
|---|---|
| **Live** | Values as they arrive, every 2 seconds |
| **1H**, **6H**, **24H** | 10-minute averages |
| **7D** | Hourly averages |
| **30D** | Daily averages |
| **Custom** | A **Start Date & Time** and **End Date & Time** you pick |

The panel takes a sample every 10 seconds while it runs. It keeps 10-minute averages for 7 days and hourly averages for 90 days, in its own database. While the panel is stopped, nothing is recorded, so the chart has a gap.

**Top Processes** lists the 15 processes using the most **CPU** or **Memory** (the buttons choose the order), with the service each belongs to, its user, CPU %, memory % and status.

## Processes

**System › Processes** lists up to 100 running processes, the busiest first, with tiles for **Total Processes**, **Running** and **Sleeping**.

- Click a column (**PID**, **Name**, **User**, **CPU%**, **MEM%**, **Memory**, **Status**, **Uptime**) to sort by it.
- **Search processes...** filters by name.
- **Auto-refresh** reloads the list every 5 seconds; **Refresh** does it at once.

### Stop a process

The **×** button on a row opens **Kill Process**. Confirming sends the process the signal `SIGTERM`, which asks it to stop; most programs end cleanly. It is sent as root, so it works on any process.

A few processes are **protected** and cannot be stopped here (their button shows a lock): process 1, `systemd`, `sshd`, `kiwipanel`, `kiwipanel-agent`, `lsws` and `litespeed`.

:::caution
Stopping MariaDB's or PHP's processes breaks websites until they come back. To restart a service, use **Settings › Services** instead. See [Services](/settings/services/).
:::

A process that ignores `SIGTERM` keeps running. Stop it from a root shell (`kill -9 <PID>`) or the [rescue terminal](/system/rescue-terminal/).

## Network

**System › Network** (titled **Open Ports**) lists every port the server listens on, read from `ss`. Tiles count **Total Ports**, **TCP Ports**, **UDP Ports** and **Public-facing** ones.

The **Listening Ports** table shows:

| Column | What it shows |
|---|---|
| **Port** | The port, with a badge: **Well-known** (1–1023), **Registered** (1024–49151) or **Ephemeral** (above) |
| **Protocol** | **TCP** or **UDP** |
| **Address** | Where it listens. **Public** means every address (`0.0.0.0`, `::` or `*`) |
| **Process**, **PID** | The program listening |
| **State** | **LISTEN** for TCP, **UNCONN** for UDP |

**Public** means the program accepts connections on every address of the server. Whether the internet can reach it depends on the firewall: see [Firewall](/features/firewall/). A port that should be private (a database, a cache) should listen on `127.0.0.1`, or be closed in the firewall.

**Auto-refresh** reloads the list every 5 seconds.

## Who can do this

Administrators. A demo account can look at the three pages but cannot stop a process. Website owners do not see the **System** menu.

## Troubleshooting

| Problem | What to do |
|---|---|
| The chart has a gap | The panel was stopped or restarting then. Nothing is recorded while it is down. |
| **7D** or **30D** shows few points | The server is new, or the panel has not been running long enough to build hourly and daily averages. |
| A process is gone from the list after **Kill Process**, then comes back | systemd restarted it. Stop the service on **Settings › Services** instead. |
| "process … is protected and cannot be killed" | That process keeps the server or the panel running. Restart its service, or use a root shell. |
| The process or port list is empty, or shows an error | The panel could not reach the agent. In a root shell: `systemctl status kiwipanel-agent`. |
| A port shows **Public** that should not be reachable | Close it in the firewall, or change the program's settings to listen on `127.0.0.1`. |
