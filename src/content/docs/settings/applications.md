---
title: "Applications"
description: "Install and remove PHP versions on Settings › Applications, and see which other server software is installed."
lastUpdated: 2026-12-20
---

**Settings › Applications** installs and removes PHP versions, and shows which other server software is installed.

:::note
Installing and removing PHP versions and extensions from the panel comes with the release after v0.9.53. On v0.9.53 and older, use a root shell: see [On v0.9.53 and older](#on-v0953-and-older).
:::

## Quick start: add a PHP version

1. Open **Settings › Applications**. The **PHP versions** card lists the versions this server's repositories offer, from 8.1 to 8.6.
2. Press **Install** on the version's row.
3. Read the confirmation: it lists every package that will be installed and the disk space it needs. Press **Install**.
4. Wait for the job to end (usually under a minute). The version is then installed with KiwiPanel's security settings, and you can choose it on a website's **PHP** tab.

No website uses a new version until you choose it for that website, and new websites keep getting the same default version as before: installing a newer version does not change it. The default moves only when its own version is removed (to the newest one installed).

## The PHP versions card

Each row shows the version, the date its security support ends, whether it is installed, and how many websites use it. A version whose security support has ended is marked **Ended**: it gets no more security fixes, so install it only to move an older website here.

- **Install** installs the version: the PHP binary, `-common`, the MySQL driver, cURL and OPcache, plus XML, Mbstring, GD, Intl and Zip when this server can install them. The confirmation names any of these that cannot be installed here.
- **Extensions** opens the version's page, where its extensions are installed and removed: see [PHP Version Management](/features/phpmanage/#extensions). Each version has its own extensions.
- **Remove** removes every package of the version. It is greyed out while a website uses the version; hover over it to see why. Move those websites to another version first, on each website's **PHP** tab.

PHP 8.3 is also OpenLiteSpeed's own default PHP (its server configuration names it), so it cannot be removed.

Removing a version keeps an edited `php.ini`. On Debian and Ubuntu it is used again if you reinstall the version; on AlmaLinux and Rocky it is kept as `php.ini.rpmsave` and a reinstall starts from LiteSpeed's file.

## How an install or removal runs

- **Checked first.** Before the confirmation, KiwiPanel asks the package manager what the change would do. If it would also upgrade other packages, the change is refused and nothing happens: apply the waiting updates first (**Updates › PHP Updates** or **Updates › System Updates**). If the disk has too little room, the change is refused with the figures.
- **One at a time.** Only one install or removal runs on the server at a time, and not during a PHP, OpenLiteSpeed or KiwiPanel update or a MariaDB backup.
- **Another package manager.** If the system's automatic updates are running, the job waits for them for up to 5 minutes ("Waiting for another package manager to finish").
- **The page follows the job.** You can leave the page; the job goes on, and its end is recorded in **Recent Activities**.
- **If the server restarts during a job**, the page says the job was interrupted. The next install or removal finishes it first.

## Other server software

The second list shows whether OpenLiteSpeed, MariaDB, Redis, Memcached, Node.js, Composer, Git, Fail2Ban and other software is installed, with its version. Installing and removing this software from the panel comes in a later release. **Manage** opens the software's page on **Settings › Services**.

WordPress is not server software: it is installed per website, on the website's **Apps** tab.

## On v0.9.53 and older

The page's **Install** and **Uninstall** buttons do not work on these releases. Install a version from a root shell instead (here PHP 8.4):

```bash
# Debian and Ubuntu
apt-get update
apt-get install -y lsphp84 lsphp84-common lsphp84-mysql lsphp84-curl

# AlmaLinux and Rocky Linux
dnf install -y --disableexcludes=main lsphp84 lsphp84-common lsphp84-mysqlnd lsphp84-process lsphp84-xml
```

KiwiPanel writes its own ini files for the new version (its security settings included) within about a minute of seeing it. To remove a version, move its websites to another version, then:

```bash
# Debian and Ubuntu: lift KiwiPanel's hold on the packages, then remove them
apt-mark unhold $(apt-mark showhold | grep '^lsphp84')
apt-get remove -y $(dpkg -l 'lsphp84*' | awk '/^ii/ {print $2}')

# AlmaLinux and Rocky Linux
dnf remove -y --disableexcludes=main 'lsphp84*'
```

## Who can do this

Only the root administrator installs and removes PHP versions. Other administrators see the page without its buttons.

## Troubleshooting

| Problem | What to do |
|---|---|
| "PHP 8.4 has an update waiting, and this install would apply part of it" | Update the version on **Updates › PHP Updates**, then install. |
| "It would also upgrade installed system packages" | Apply the waiting updates on **Updates › System Updates**, then install. |
| "not enough disk space to install" | Free space on the disk named in the message. |
| "the packages could not be downloaded from LiteSpeed's repository" | The server cannot reach `rpms.litespeedtech.com`. Check its network or firewall, then try again. Nothing was changed. |
| "another package job is running" | Wait for it to end. |
| **Remove** is greyed out | Websites use the version, or it is OpenLiteSpeed's default (PHP 8.3). Hover over the button to see which. |
| A version is not in the card | This server's repositories do not offer it, or KiwiPanel does not support it (7.4 and 8.0). |
