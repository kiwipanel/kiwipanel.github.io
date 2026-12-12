---
title: "Useful Tips"
description: "Find which versions of OpenLiteSpeed, MariaDB and KiwiPanel a server runs, in the panel or from the command line."
lastUpdated: 2026-12-12
---

Short answers to questions that come up when you look after a KiwiPanel server.

## Which versions does the server run?

### In the panel

- **Settings › Services** lists OpenLiteSpeed, MariaDB and PHP with their versions. See [Services](/settings/services/).
- **Updates › OpenLiteSpeed Updates** shows the installed OpenLiteSpeed version in its **Installed** card, and whether a newer one is available. See [Updating OpenLiteSpeed](/features/update-ols/).
- **Updates › KiwiPanel Updates** shows KiwiPanel's own version, as **System Version**. See [Updating KiwiPanel](/features/update/).

### From the command line

These work even when the panel is down.

OpenLiteSpeed, the version that is installed:

```bash
/usr/local/lsws/bin/openlitespeed -v
```

The package, on Debian and Ubuntu, then on AlmaLinux, Rocky Linux and RHEL:

```bash
dpkg -s openlitespeed | grep '^Version'
rpm -q openlitespeed
```

MariaDB:

```bash
mariadb --version
```

The package name depends on where MariaDB came from. On Debian and Ubuntu, and on AlmaLinux, Rocky Linux and RHEL when the system's own MariaDB was recent enough, it is `mariadb-server`. On AlmaLinux, Rocky Linux and RHEL when the installer took MariaDB from MariaDB's own repository, it is `MariaDB-server`:

```bash
dpkg -s mariadb-server | grep '^Version'        # Debian, Ubuntu
rpm -q mariadb-server || rpm -q MariaDB-server  # AlmaLinux, Rocky Linux, RHEL
```

A PHP version, for example PHP 8.3:

```bash
/usr/local/lsws/lsphp83/bin/php -v
```

KiwiPanel itself:

```bash
kiwipanel panel version   # as root
kiwi version              # the bash rescue tool
```

See [the kiwipanel command](/reference/cli/) and [the kiwi rescue tool](/reference/kiwi/), whose `kiwi status` checks the panel's health when you cannot reach it.

OpenLiteSpeed's release notes: [openlitespeed.org/release-log](https://openlitespeed.org/release-log/).

## Who can do this

The panel pages: administrators. The `kiwipanel` and `kiwi` commands: root on the server.
