---
title: "Applications"
description: "Install and remove PHP versions, Composer, WP-CLI, the object cache and Node.js on Settings › Applications, and see which other server software is installed."
lastUpdated: 2026-12-22
---

**Settings › Applications** installs and removes PHP versions, the command-line tools, the object cache and Node.js, and shows which other server software is installed.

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

## Command-line tools

:::note
Comes with the release after v0.9.53.
:::

**Composer** and **WP-CLI** are not installed by default. Press **Install** on their row: KiwiPanel downloads one file (Composer from getcomposer.org, WP-CLI from its GitHub releases) and checks it against the SHA-256 pinned in this KiwiPanel release. Every website's terminal and cron jobs can then run `composer` and `wp` with the website's own PHP version, as `php` always does. Websites cannot change the file.

- **Remove** takes Composer away again. Websites keep their own files, their `vendor` folders included.
- WP-CLI has no **Remove**: KiwiPanel's WordPress tools (installs, updates, the Toolkit) use the same file, and download it themselves when they need it.
- "Not the pinned file" means the file on the server differs from the one this release pins. **Reinstall** puts the pinned one back.

Only the root administrator installs or removes them.

## Object cache

:::note
Comes with the release after v0.9.53.
:::

The **Object cache** card installs the program each website's own cache runs on: Valkey, or Redis where the server's system offers no Valkey (Ubuntu 22.04, Debian 12). Nothing is installed by default. Websites then turn their cache on from their own **Settings › Object Cache** (see [Object Cache](/website/object-cache/)).

**Install** shows the package manager's own trial first, like a PHP version. It installs the program from the system's own repositories and keeps its shared service off (each website gets a cache of its own instead), then installs phpredis for every PHP version that lacks it. Each version's PHP restarts; running requests finish first.

The card also holds:

- **Each website's cache**: the size of a cache turned on from now (16 to 512 MB, 32 MB by default).
- **All caches together, % of memory**: how much of the server's memory every cache together may use (25 % by default). The line below says how many caches of the chosen size fit.
- **Owners may turn their website's cache on**: on by default; off, only administrators turn caches on and off.
- The list of websites with a cache, each **Running**, **Paused** (website suspended or in Recently deleted) or **Switched on, not running**.

**Remove** is offered only when no website has a cache. It is refused while a shared Valkey or Redis that KiwiPanel did not start runs on the server: something may use it. The card names such a service; KiwiPanel never stops it.

If the card says a PHP version "has no phpredis", install phpredis on that version's **Extensions** tab: its WordPress websites cannot use their cache until then.

Only the root administrator installs or removes the object cache; every full administrator changes its settings.

## Node.js

:::note
Comes with the release after v0.9.53.
:::

The **Node.js** card installs Node.js's official builds from nodejs.org, several versions side by side. Nothing is installed by default. The card offers each long-term release line that is still supported (today 22, 24 and 26), with the date its support ends. Each website then chooses its version on its own **Settings › Node.js** (see [Node.js](/website/nodejs/)).

**Install** downloads the line's newest release (about 60 MB). It is installed only after three checks:
- Node.js's list of checksums is signed by one of the Node.js release keys that KiwiPanel carries;
- the download matches its signed checksum;
- the new build runs on this server.

A failed check installs nothing and says why.

What a new version changes:
- **The first version installed** becomes every website's Node.js.
- **A newer version** becomes the default for websites made later. A website that already has Node.js keeps its version: to move them, press **Move N websites to …** on the older version's line (a confirmation lists them). They then follow the newest version again. Run `npm rebuild` in a website that uses native modules, and restart its programs.
- **An older version** is offered only to websites that choose it.

**Updates** run daily by themselves; **Check now** runs one at once. Each update installs the line's newest release, checked the same way, and keeps the release it replaced. **Go back to …** makes that previous release current again. A program already running keeps its release until it is restarted; its website's card names it.

**Remove** is refused while a website chose the version: the card names the websites, and each has to choose another version first. Websites that follow the server's default move to the next newest version, or lose Node.js when the last version is removed.

The server needs `gpgv` or `sqv` to check the signature. KiwiPanel's installer puts `gpgv` on every supported system, and Debian 13 also has `sqv`. If neither is there, the card says so: install the gnupg2 package (AlmaLinux and Rocky) or gpgv (Debian and Ubuntu).

Only the root administrator installs, updates, goes back and removes; other administrators see the card without its buttons.

## Database browser

Adminer, for opening one website database at a time from its Database tab, on a DNS name of its own with a Let's Encrypt certificate. Nothing is installed by default. Type the name (its A record must already point to this server) and press **Install**; **Switch off** stops it and keeps it installed, **Remove** takes it away. **Website owners** shows whether owners may use it on their own websites (on by default); **Refuse website owners** closes their open sessions at once. A name the browser used stays reserved until you press **Release**. The browser needs nftables (`apt install nftables` on a Debian cloud image).

Only the root administrator installs, switches, removes and releases; other administrators see the card without its buttons. How it is used: [Database browser](/website/database-browser/).

## Other server software

The last list shows whether the other software KiwiPanel relies on is installed here, with its version: OpenLiteSpeed, MariaDB, Git and Fail2Ban. **Manage** opens the software's page on **Settings › Services**.

Software that conflicts with OpenLiteSpeed or MariaDB (Nginx, Apache, MySQL, PostgreSQL), or that nothing in KiwiPanel uses (phpMyAdmin, Netdata, Grafana, ModSecurity, ClamAV, Memcached), is not listed. The object cache replaces a shared Redis.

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
| "Node.js 26.15.1 does not run on this server: it needs the system library libatomic.so.1" | Install the library's package (`dnf install libatomic` on AlmaLinux and Rocky, `apt install libatomic1` on Debian and Ubuntu), then install Node.js again. KiwiPanel's installer adds it from the release after v0.9.53; a server installed before may lack it (AlmaLinux 10, Ubuntu 24.04). |
| "Node.js's checksums are not signed by a known Node.js release key" | Nothing was installed. Try again later. If it persists, Node.js's releasers changed their keys and the next KiwiPanel release brings the new ones. |
| "Node.js 22 is chosen by …" | Choose another version on each named website's **Settings › Node.js**, then remove. |
