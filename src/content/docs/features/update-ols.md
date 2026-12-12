---
title: "Updating OpenLiteSpeed"
description: "Update OpenLiteSpeed from the panel with a configuration backup, a check of every website before and after, and an automatic rollback when a check fails. What to pay attention to, and what KiwiPanel takes care of."
lastUpdated: 2026-12-12
---

OpenLiteSpeed serves every website on the server, so an update that goes wrong takes all of them down at once. The **OpenLiteSpeed Updates** page updates it in one click and checks the result: it records how every website answers, backs up the configuration, installs the new version, restarts, checks every website again, and **rolls back by itself** when a check fails.

## Quick start

1. Open **Updates › OpenLiteSpeed Updates**.
2. **Check now** to look for a new version (KiwiPanel also looks once a day).
3. The first time: as the **root administrator**, turn on **Allow updating OpenLiteSpeed from this page on this server** (see [below](#the-switch-is-off-by-default)).
4. **Update OpenLiteSpeed**, then confirm.
5. Stay on the page until the **Update** card says **Done** or **Failed**. Websites are unavailable for a few seconds during the restart.

## Things to pay attention to

### The switch is off by default

On a new server the **Update OpenLiteSpeed** button is disabled. Only the root administrator can turn on **Allow updating OpenLiteSpeed from this page on this server**, in the **Updating from this page** card at the bottom of the page. Turn it on after the update has been tried on a test server, or after taking a **snapshot at your provider**. Checking for updates and **Check now** work while it is off.

### Take a snapshot first

The rollback puts back the previous version and its configuration, and it has been tested on purpose with failures. It is still an attempt, not a promise: a provider snapshot is the one way back that does not depend on the server's own state.

### Websites stop for a few seconds

OpenLiteSpeed is restarted once. Every website is unavailable for a few seconds (KiwiPanel waits up to 30 seconds for the service to come back). Pick a quiet hour.

- **AlmaLinux, Rocky Linux, RHEL:** KiwiPanel installs the package without letting it restart the server, tests the new version's configuration, and only then restarts.
- **Debian, Ubuntu:** the package restarts OpenLiteSpeed itself as it installs (this cannot be turned off); KiwiPanel checks right after.

### "Homepage did not answer" means: check those sites

After the update KiwiPanel asks every website twice:

| Check | What it proves | When it fails |
|---|---|---|
| **The server check** | OpenLiteSpeed itself answers for the site, over HTTP and HTTPS. It runs no PHP. | Any site that answered before and no longer does → **rollback**. |
| **The homepage** | The site's own application answers `/`. | **Rollback only when it is widespread**: at least 3 sites and 20 % of them, or every site on a server with fewer than 3. Otherwise the sites are listed by name. |

So one WordPress site whose homepage fails after the update does **not** undo the update for everyone: it shows under **Homepage did not answer after the update**, with *"OpenLiteSpeed answered for these sites; their own application did not. Check each site."* Open those sites yourself.

### "Not checked in time" is not "passed"

Each round of checks has a time limit (3 minutes plus a second per website, at most 10 minutes). A site not reached in time is listed under **Not checked in time**. The final message can still begin with *"…and every check passed"* and then add *"N websites were not checked in time"*: read that line, and open those sites.

### A homepage that needs more than about 35 seconds counts as not answering

Each request gets 10 seconds, then one retry of 25 seconds. A site that was already that slow (or broken) **before** the update is listed under **Not answering before the update either** and ignored, so it never causes a rollback.

### Updates made outside the panel are noticed, not checked

KiwiPanel never holds or excludes OpenLiteSpeed from the system's package manager. If it is upgraded by hand (`dnf upgrade`, `apt upgrade`) or by automatic updates, KiwiPanel notices within an hour and runs its **Checks after a change**: the configuration test, KiwiPanel's include line, that the WebAdmin console is still off, that the service runs and starts at boot, that no process runs the old binary. Problems appear in red on the page and turn the health check `kiwipanel:openlitespeed_update` red.

That check does **not** test your websites and does **not** roll back. Updating from this page is the way that does.

### If OpenLiteSpeed "still runs the old version"

After an update made outside the panel, the old binary can keep running until a restart. The **Installed** card then says *"OpenLiteSpeed was updated but still runs the old version."* with a **Restart OpenLiteSpeed** button. KiwiPanel never restarts for this on its own; the button tests the configuration first and refuses to restart a configuration that fails.

### After a crash

OpenLiteSpeed restarts by itself a few seconds after a crash, on every family (on Debian the installer adds this to the service). If it crashes again and again, systemd gives up and KiwiPanel's watchdog starts it again: see [Self-healing](/features/selfheal/).

An alert, **An OpenLiteSpeed update failed**, can tell you when an update fails, by email, Telegram or a webhook: see [Notifications](/settings/notifications/). Comes with the release after v0.9.51.

### Your own holds and exclusions

- **Debian, Ubuntu:** if you held the package (`apt-mark hold openlitespeed`), the page respects it and refuses with *"OpenLiteSpeed is held by the administrator (apt-mark hold)."* Run `apt-mark unhold openlitespeed` to update from the page. While **System Updates** runs it holds the package itself, and the update is refused as busy until it has finished.
- **AlmaLinux, Rocky Linux, RHEL:** an `exclude=openlitespeed` line in DNF's configuration stops `dnf upgrade`, but **not** the update from this page: pressing Update is itself the decision.

### AlmaLinux, Rocky Linux and RHEL 9 and 10

Versions 9 and 10 ship DNF 4, and both update from this page. A server running DNF 5 is refused before anything changes; use **The manual way** card's commands there.

### Configuration files the package leaves aside

If the new package ships a changed default configuration file, the package manager leaves it beside yours (`.rpmnew`, `.dpkg-…`). KiwiPanel lists them for information and never merges them: your configuration stays as it was.

## Things you do not have to worry about

| | |
|---|---|
| **Your PHP versions** | The update never installs, upgrades or removes a PHP or MariaDB package. On AlmaLinux, Rocky Linux and RHEL, LiteSpeed's package lists PHP packages that cannot be installed; KiwiPanel installs OpenLiteSpeed without them, as the installer did. Any PHP or MariaDB package change during the update counts as a failure and rolls back. |
| **Your configuration** | `conf` and `admin/conf` are copied, and the copy read back and compared, before anything is installed. The newest 3 copies are kept. |
| **Website changes made during the update** | Saving a website, issuing a certificate, a changed `.htaccess`: their reloads wait and are applied once at the end ("Reload applied after the update"). A restart asked for meanwhile is refused with a message; try again after. |
| **System Updates** | **System Updates** never updates OpenLiteSpeed: it leaves it for this page and lists it under **Not updated**. On Debian and Ubuntu it holds the package only for its own run and releases it after, even when the run fails; a hold you set yourself is never touched. |
| **Two updates at once** | One lock covers OpenLiteSpeed, PHP, System Updates and KiwiPanel updates: a second one is refused while one runs. |
| **A full disk** | Free space is checked before the backup and the install, with a reserve; when it does not fit, nothing is changed. |
| **Cloudflare, DNS, missing certificates** | The checks ask OpenLiteSpeed directly on this server (`127.0.0.1`) with each site's name. A site without a certificate is checked over HTTP; an HTTPS-only site's redirect counts as answering. |
| **A tampered package** | The package must come from LiteSpeed's repository over https. On AlmaLinux, Rocky Linux and RHEL its signature must be LiteSpeed's own key (the one the repository file names, not any key on the system); on Debian the version kept for a rollback is checked by its SHA-256 before it is installed. |
| **The WebAdmin console** | KiwiPanel does not use OpenLiteSpeed's WebAdmin console (port 7080) and turns it off once, a minute after the agent's first start; every check after an update confirms it stayed off. |
| **The repository** | Once, KiwiPanel switches LiteSpeed's repository to https (and, on Debian and Ubuntu, to its own signing key), after proving the change on a private copy. The original files are kept. |
| **The agent stopping mid-update** | The job is marked **Interrupted**, the page says so, and the health check turns red until it is looked at. |

## What the update does

The **Update** card follows each step as it runs:

| Step | What happens |
|---|---|
| Checks before starting | The service runs and `openlitespeed -t` passes. Refused if another update runs, a KiwiPanel update is staged, or (Debian) a package is half-installed: run `dpkg --configure -a` first. |
| Find the new version | The repository's newest version. Nothing newer: *"Already up to date … Nothing was changed."* |
| Check the server and every website | Each site's answer before the update, to compare with after. |
| Fetch and inspect the packages | The new package, and where it can the installed one, for the rollback. |
| Check free space | Per filesystem, with a reserve of 1 GiB or 5 %. |
| Back up the configuration | `conf` and `admin/conf`, read back and compared. |
| Install the new version | KiwiPanel's own reloads wait until the end. |
| Check the installed package | The package state as the system reports it, never the installer's exit code alone. |
| Restart OpenLiteSpeed | Websites are unavailable for a few seconds. |
| Check the server and every website again | The version, `openlitespeed -t`, ports 80 and 443, every website, the WebAdmin console, and that no PHP or MariaDB package changed. |
| Roll back | Only when a check failed. |
| Record the result | |

### The messages

| Message | Meaning |
|---|---|
| **OpenLiteSpeed was updated from X to Y and every check passed.** | Done. Read any line added after it (sites not checked in time, certificate warnings). |
| **… the homepages of N websites did not answer after the update (listed below): check those sites.** | Done. The server answers for every site; those sites' own applications did not. |
| **Nothing was changed: …** | Refused or failed before the install. The server is as it was. |
| **The update to Y failed (…) and was rolled back: OpenLiteSpeed X runs again with the configuration it had, and its checks passed.** | Failed, and fully put back. |
| **Not put back: …** | The rollback did not finish. The message names what is not back, the configuration backup's folder, and the commands to finish **by hand**. Act on it now. |

A certificate that changed during the update (a renewal) is a **warning**. A certificate that **stopped naming the site** fails the update.

## Going back to the previous version

There is no "downgrade" button: the update rolls back by itself when its checks fail. If you want to go back later, the **The manual way** card shows the commands for this server, with a configuration backup and the line to go back.

- **AlmaLinux, Rocky Linux, RHEL:** the previous version is downloaded again from LiteSpeed's repository, which keeps every build.
- **Debian, Ubuntu:** the repository lists only the newest version, so KiwiPanel keeps the installed version's `.deb` (the newest 2) and tries again to fetch it at each update. When it cannot, a failed update can put the configuration back but not reinstall the old version. The note above the **Update OpenLiteSpeed** button says which applies on this server, before you press it.

## Where things are

| Path | What it is |
|---|---|
| `/var/lib/kiwipanel/ols-update/backups/<time>/` | Configuration copies taken by updates (newest 3). |
| `/var/lib/kiwipanel/ols-update/packages/` | Debian, Ubuntu: kept `.deb` files for a rollback (newest 2). |
| `/var/lib/kiwipanel/ols-update/state.json` | The last check, the last update and its result. |
| `/var/lib/kiwipanel/ols-update/repo-backup-<time>/` | The repository files before the https change. |
| `/var/lib/kiwipanel/ols-update/apt-hold.json` | Present only while System Updates holds the package. **Never delete it by hand.** |

Each update, each change made outside the panel, each restart from this page and each change of the switch is written to the activity log.

## Who can do this

- **Administrators** check for updates, update OpenLiteSpeed (once the switch is on) and press **Restart OpenLiteSpeed**.
- Only the **root administrator** turns the switch on or off.
- A demo account sees the page but cannot change anything. Website owners do not see it.

## Troubleshooting

| Symptom | Cause |
|---|---|
| The button is disabled: *"Updating from this page is turned off on this server"* | The switch is off; the root administrator turns it on. |
| *"Only an administrator can update."* | A client or demo account. |
| *"OpenLiteSpeed is held by the administrator (apt-mark hold)."* | Your own hold: `apt-mark unhold openlitespeed`. |
| *"System Updates holds OpenLiteSpeed while it runs"* | Wait for System Updates to finish. |
| *"Another update (PHP, System Updates or KiwiPanel) is running"* | Wait for it to finish. |
| **Check now** answers busy | An update holds the lock; try again after it. |
| *"Only DNF 4 is supported"* | The server runs DNF 5: use **The manual way**. |
| The health check `kiwipanel:openlitespeed_update` is red | A problem under **Checks after a change**, or an interrupted or not-put-back update. |
| The health check names `/var/lib/kiwipanel/ols-update/drill` | A test file that makes the next update fail on purpose. The panel never writes it: delete it. |

## Related

- [Locations](/introduction/locations/)
- [Updating KiwiPanel](/features/update/)
