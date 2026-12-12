---
title: "Applications"
description: "The list of server software on Settings › Applications, and how to add or remove a PHP version from a root shell while the page's buttons do not work."
lastUpdated: 2026-12-12
---

**Settings › Applications** lists the server software KiwiPanel knows about and shows which of it is installed.

:::caution[Install and Uninstall do not work today]
The page runs the package manager from the panel's own process, and the panel deliberately has no root rights. On an installed server every **Install** and **Uninstall** ends with "Installation failed: …" or "Uninstallation failed: …", and nothing changes. Use a root shell instead, as shown below. Installing and removing PHP versions and extensions from this page is on the [roadmap](/roadmap/).
:::

## Quick start: add a PHP version

1. Open **Settings › Applications** and check that the version is **Not Installed**.
2. In a root shell, install LiteSpeed's packages for it (here PHP 8.4):

   ```bash
   # Debian and Ubuntu
   apt-get update
   apt-get install -y lsphp84 lsphp84-common lsphp84-mysql lsphp84-curl

   # AlmaLinux and Rocky Linux
   dnf install -y --disableexcludes=main lsphp84 lsphp84-common lsphp84-mysqlnd lsphp84-process lsphp84-xml
   ```

3. Wait a few minutes. The version then appears on **Settings › Services** and in each website's PHP version list, and KiwiPanel writes its own ini files for it (its security settings included) within about a minute of seeing it.

On AlmaLinux and Rocky, KiwiPanel keeps PHP packages out of normal system updates with an exclusion in dnf's configuration. `--disableexcludes=main` lifts that exclusion for this one command only.

## The list

Use the category filter (**All**, **Web Servers**, **Databases**, **CMS**, **Development**, **Database Tools**, **Monitoring**, **Security**) or the search box. Each row shows its category and **Installed** (with the version) or **Not Installed**. **Refresh Status** checks again; **Manage Services** opens **Settings › Services**.

The list includes OpenLiteSpeed, Nginx, Apache, MariaDB, MySQL, PostgreSQL, Redis, Memcached, PHP 8.1 to 8.5, Node.js, Composer, Git, phpMyAdmin, Adminer, Netdata, Grafana, Fail2Ban, ClamAV and ModSecurity. KiwiPanel itself uses only OpenLiteSpeed, MariaDB and PHP; the rest is listed for convenience. The **CMS** category is empty: WordPress is installed per website, on the website's **Apps** tab.

**Manage** on a row opens its page on **Settings › Services**. Only OpenLiteSpeed, MariaDB and the PHP versions have such a page; for the others, **Manage** answers "Service not found".

## The PHP packages

These are the packages the page names for each PHP version. Install the same set by hand.

| System | PHP 8.5 | PHP 8.1 to 8.4 |
|---|---|---|
| Debian, Ubuntu | `lsphp85`, `-common`, `-mysql`, `-curl` | the same, plus `-imap`, `-intl`, `-pgsql`, `-sqlite3`, `-tidy` |
| AlmaLinux, Rocky | `lsphp85`, `-common`, `-mysqlnd`, `-process`, `-xml` | the same, plus `-pgsql`, `-tidy` |

The installer sets up PHP 8.5, 8.4 and 8.3. Extensions for an installed version are managed on its page: see [PHP Version Management](/features/phpmanage/#extensions).

### What AlmaLinux and Rocky cannot have

LiteSpeed's PHP packages for these systems depend on libraries the systems do not ship, so some extensions cannot be installed at all:

- **mbstring**, **intl** and **imap**: missing on AlmaLinux and Rocky 9 and 10.
- **gd** and **imagick**: missing on version 9; they install on version 10.

WordPress runs without them, but some plugins need them. On Debian and Ubuntu, `lsphpXY-common` already includes mbstring, xml and gd. Details: [Extensions that do not exist on AlmaLinux and Rocky](/features/phpmanage/#extensions-that-do-not-exist-on-almalinux-and-rocky).

## Remove a PHP version

1. Move every website that uses the version to another one, on each website's **PHP** tab. The version's page on **Settings › Services** lists the websites still on it.
2. In a root shell, remove its packages:

   ```bash
   # Debian and Ubuntu: lift KiwiPanel's hold on the packages, then remove them
   apt-mark unhold $(apt-mark showhold | grep '^lsphp84')
   apt-get remove -y $(dpkg -l 'lsphp84*' | awk '/^ii/ {print $2}')

   # AlmaLinux and Rocky Linux
   dnf remove -y --disableexcludes=main 'lsphp84*'
   ```

On Debian and Ubuntu the installer holds PHP packages (`apt-mark hold`) so that system updates leave them alone; a held package is not removed until it is unheld.

## Who can do this

Administrators can open the page. Installing and removing software needs a root shell today.

## Troubleshooting

| Problem | What to do |
|---|---|
| "Installation failed: exit status …" or "Uninstallation failed: …" | Expected today: the panel cannot install software. Use a root shell as above. |
| `dnf` says the PHP packages are "filtered out by exclude filtering" | Add `--disableexcludes=main` to the command. |
| A PHP version installed by hand does not appear | Wait a few minutes, then press **Refresh All** on **Settings › Services**. Check that `/usr/local/lsws/lsphp84/bin/lsphp` exists. |
| **Manage** answers "Service not found" | Only OpenLiteSpeed, MariaDB and PHP have a page. |
| A plugin asks for mbstring, intl or gd on AlmaLinux 9 | Those extensions cannot be installed there. See above. |
