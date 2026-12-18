---
title: "Updating PHP"
lastUpdated: 2026-12-18
---

Update each installed PHP version to LiteSpeed's latest packages for it, one version at a time, without touching the others.

## Quick start

1. Open **Updates › PHP Updates**.
2. Press **Check all**, or **Check Updates** on one PHP version.
3. On a version with updates, press **Apply Updates** and confirm. The page follows the update while it runs.
4. When it has finished, press **Activate Workers** on that version, at a quiet hour.
5. Open a website that uses that PHP version and check that it works.

## Updating and activating are two steps

**Apply Updates** installs the new packages. Your websites keep running the PHP they run now until you press **Activate Workers**. That button reloads OpenLiteSpeed gracefully: requests in progress finish first, new requests use the updated PHP. Activation does not check your websites for you: open one afterwards.

![The PHP Updates page after an activation: the message "PHP 8.5 activated: OpenLiteSpeed reloaded gracefully", and the installed versions PHP 8.3, 8.4 and 8.5, each with its package version, its modules, its status and a Check Updates button](/static/php_updates.jpg)

An update changes only the packages of that one version (for example `lsphp83`). The other PHP versions, MariaDB and OpenLiteSpeed are not changed. It installs no new extension; it updates the packages already installed.

Any installed version named `lsphp` followed by two digits can be updated, `lsphp81` to `lsphp85` included.

## How PHP packages stay protected

Between updates, KiwiPanel keeps the PHP packages away from the system's own package updates, so `apt upgrade`, `dnf update` and **Updates › System Updates** never change PHP behind your back:

- **Debian, Ubuntu:** the packages are held (`apt-mark hold`).
- **AlmaLinux, Rocky Linux, RHEL:** an `exclude=` line in DNF's configuration covers them.

An update lifts the protection for its one version, for its one transaction, then puts it back and reads it back. When a package is not protected before the update, the update refuses with "restore protection before updating".

## One update at a time

From the panel, a PHP update takes KiwiPanel's update lock for its whole run. KiwiPanel updates, System Updates, OpenLiteSpeed updates, the other PHP updates and MariaDB backups use the same lock, so only one runs at a time; a second one is refused ("another update is already running"). A PHP update is also refused while a KiwiPanel update is waiting to be applied.

## From the command line

As root:

```bash
kiwipanel component update-lsphp lsphp83
```

It does the same update as the panel and prints the version before and after, the packages that changed and the protection state.

:::caution[The command takes no lock]
`kiwipanel component update-lsphp` does **not** take KiwiPanel's update lock, although its help text says it does. Run it only when nothing else updates: no update running on the **Updates** pages, no MariaDB backup, no `apt` or `dnf` of your own. Prefer **Updates › PHP Updates**.
:::

After the command, press **Activate Workers** for that version in **Updates › PHP Updates**.

## When an update fails

If it fails before any package changed (a check, a missing protection, another update running), nothing was changed.

If it fails during or after the package transaction, **packages may be partly updated**. There is no automatic rollback. Then:

1. Do not press **Activate Workers** and do not restart the web server.
2. Read the whole error, on the page or in the command's output.
3. Look, without changing anything:

   ```bash
   # Debian, Ubuntu
   sudo dpkg --audit
   sudo apt-mark showhold
   # AlmaLinux, Rocky Linux, RHEL
   sudo dnf config-manager --dump | grep -i exclude
   # The PHP binary and its extensions (use your version's folder)
   /usr/local/lsws/lsphp83/bin/lsphp -v
   /usr/local/lsws/lsphp83/bin/php -m
   ```

4. Do not run a full-system upgrade, a downgrade or a removal to get past the error.

A reboot, a power loss or a killed process during an update can leave the PHP packages without their protection on Debian and Ubuntu: check `apt-mark showhold` afterwards.

## Who can do this

Administrators, in **Updates › PHP Updates**. The command needs root.

## Troubleshooting

:::danger[Never delete lock files]
Never delete `/run/kiwipanel/update.lock`, and never delete apt's, dpkg's or dnf's own lock files. The update lock is released by the system as soon as the process holding it ends, so the file existing does not mean an update is stuck. Deleting a lock can let two package transactions run at once.
:::

| Symptom | What to do |
|---|---|
| "Update lock unavailable: another update is already running" | Wait for it to finish, then try again. To see what runs, read-only: `ps -eo pid,stat,args \| grep -E '[a]pt-get\|[d]pkg\|[d]nf\|[r]pm\|[k]iwipanel'` |
| "pending self-update detected" | Open **Updates › KiwiPanel Updates** and let it finish. Never start `kiwipanel-update.service` by hand or delete its files. If it says operator recovery is required, see [Updating KiwiPanel](/features/update/#operator-recovery-required). |
| "restore protection before updating", or protection not put back | First make sure no package transaction is running. Then put the protection back with KiwiPanel's own script (below). |
| Package discovery fails | The package database may be damaged. Debian, Ubuntu: `dpkg --audit` shows what is wrong, `dpkg --configure -a` finishes half-configured packages. AlmaLinux, Rocky Linux, RHEL: `dnf check`. |
| PHP does not run after the update | Leave the protection in place, do not activate, and check `lsphp -v` and `php -m` as above. |
| Extensions missing after the update | Compare `php -m` with the installed packages: `dpkg -l \| grep lsphp83` or `rpm -qa \| grep lsphp83`. |
| "DNF 5" refused | AlmaLinux, Rocky Linux and RHEL 9 and 10 ship DNF 4 and are accepted; a server running DNF 5 is not. |

<details>
<summary>Putting the protection back by hand</summary>

**Debian, Ubuntu** (holds every installed LSPHP package):

```bash
sudo bash -c '
set -euo pipefail
adapter=/opt/kiwipanel/scripts/mariadb-platform
inventory=$("$adapter" discover-installed-lsphp debian)
[[ -n "$inventory" ]] || { echo "No installed LSPHP packages found" >&2; exit 1; }
mapfile -t packages <<<"$inventory"
"$adapter" pin-packages-debian "${packages[@]}"
apt-mark showhold
'
```

**AlmaLinux, Rocky Linux, RHEL** (adds the exclusions, keeps any you already have):

```bash
sudo /opt/kiwipanel/scripts/mariadb-platform pin-packages-rhel 'MariaDB-*' 'mariadb-*' 'lsphp*'
sudo dnf config-manager --dump | grep -i exclude
```

Never clear all exclusions to get an update through.

</details>
