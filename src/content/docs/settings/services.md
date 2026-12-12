---
title: "Services"
description: "See whether OpenLiteSpeed, each PHP version and MariaDB are running, start, stop or restart them, and open each one's settings page."
lastUpdated: 2026-12-12
---

**Settings › Services** shows the server's web stack and lets you start, stop and restart it.

## Quick start

1. Open **Settings › Services**. The page is titled **System Services**.
2. Read the **Status** column. **Running** means systemd reports the service active; anything else (stopped, failed, still starting) shows as **Stopped**. **View health →** under it opens **System › Service Health**.
3. To restart a service, press its restart button. To change a PHP version's settings, press **Manage** on its row.

**Refresh All** reads every status again. **Install More** opens **Settings › Applications**.

## What is listed

| Row | What it is |
|---|---|
| **OpenLiteSpeed** | The web server (`lsws`). Every website goes through it. |
| **PHP X.Y** | One row per installed PHP version. PHP runs inside OpenLiteSpeed, so its status is OpenLiteSpeed's. |
| **MariaDB** | The database server. |

Each row shows the installed version.

## Start, stop and restart

- **OpenLiteSpeed** and **MariaDB** have **Start**, **Stop** and **Restart**. The button acts at once: there is no confirmation.
- A **PHP** row has only a restart button (titled "Restart PHP Workers"). It restarts **OpenLiteSpeed**, which starts every PHP version again. A PHP version cannot be started or stopped on its own.

What each action means for your websites:

| Action | Effect |
|---|---|
| Restart OpenLiteSpeed, or a PHP row's restart | Every website on the server stops answering for a few seconds. |
| Stop OpenLiteSpeed | Every website is down until you start it again. |
| Restart or stop MariaDB | Every website that uses a database fails until MariaDB is back. |

A service you **stop** here stays stopped: the self-healing watchdog restarts only a service that failed, not one a person stopped. See [Self-Healing](/features/selfheal/).

To restart only the PHP processes of one version, without restarting OpenLiteSpeed, use **Restart Workers** on that version's page instead (below).

While an OpenLiteSpeed update runs, starting, stopping or restarting OpenLiteSpeed here is refused. Try again when the update has finished. See [OpenLiteSpeed Updates](/features/update-ols/).

Each action is recorded in the server's activity log.

## A PHP version's page

**Manage** on a PHP row opens that version's page: its workers, extensions, `php.ini` values, LSAPI tuning, phpinfo and logs. It is described in [PHP Version Management](/features/phpmanage/). Its OPcache values are explained in [OPcache](/features/opcache/).

## The OpenLiteSpeed and MariaDB pages

**Manage** on these rows opens a page named after the service (for example **OpenLiteSpeed Manager**) with **Start**, **Stop**, **Restart**, and:

- **Service Status**: the status, version, configuration file and log file.
- **Service Logs**: the last 100 lines of the log, with **Refresh**. For OpenLiteSpeed that is `/usr/local/lsws/logs/error.log`; for MariaDB, its systemd journal.

:::caution[The Configuration card saves nothing]
These pages also show a **Configuration** card with **Save Configuration**. Its values are examples, not read from the server, and saving them changes nothing, although the page reports success. Change OpenLiteSpeed's or MariaDB's configuration in a root shell.
:::

## Who can do this

Administrators. A demo account can look at the pages but cannot start, stop or restart anything.

## Troubleshooting

| Problem | What to do |
|---|---|
| A row says **Stopped** although websites answer | The service may be starting or restarting. Press **Refresh All**, or check in a root shell: `systemctl status lsws`. |
| "PHP versions are managed by OpenLiteSpeed…" | A PHP version cannot be started or stopped on its own. Use its restart button, or **Restart Workers** on its page. |
| "Failed to restart …" | Read the service's log on its page or on **System › Logs**, then in a root shell: `systemctl status lsws` or `systemctl status mariadb`. |
| Starting or restarting OpenLiteSpeed is refused during an update | An OpenLiteSpeed update holds the service. Wait for it to finish on **Updates › OpenLiteSpeed Updates**. |
| A service stopped here did not come back by itself | That is expected: the watchdog leaves a stopped service alone. Press **Start**. |
| A new PHP version is not listed | Install it first, then wait a few minutes or press **Refresh All**. See [Applications](/settings/applications/). |
