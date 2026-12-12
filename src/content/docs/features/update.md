---
title: "Updating KiwiPanel"
lastUpdated: 2026-12-12
---

Update KiwiPanel itself (the panel and its root agent) to the latest stable release. KiwiPanel never updates itself on its own: you start every update.

## Quick start

1. Open **Updates › KiwiPanel Updates**. The page checks for a new release as it opens.
2. If it says **Update available**, press **Apply Update** and confirm.
3. Wait. The panel is unavailable for a minute or two; the page shows **Service is restarting** and reloads when the panel is back. Your websites keep running.
4. Read the result on the page: **Update Complete**, **Completed with Warning** or **Update failed**.

Pick a quiet moment: the panel stops during the update.

## Checking for an update

**Updates › KiwiPanel Updates** shows the version you run and checks the latest stable release (prereleases are never offered). **Check for Updates** checks again.

From a root shell:

```bash
kiwipanel panel update     # checks only: prints the current and the latest version
kiwipanel panel version    # the version and source commit you run
```

`kiwipanel panel update` changes nothing. Apply an update from the page.

Releases come from the public [kiwipanel/install](https://github.com/kiwipanel/install/releases) repository on GitHub. A release is offered only when its signed list of files checks out and it has both a panel and an agent for your server's system and processor. "Failed to check for updates" is not the same as "up to date": the server could not reach GitHub, or the release did not pass these checks.

## Applying an update

**Apply Update** asks you to confirm, then KiwiPanel:

1. Downloads the new panel and agent and checks each against the release's checksums.
2. Checks the downloaded files again as root, before anything is stopped.
3. Saves a copy of KiwiPanel's own state (database, `data.key`, configuration). If this copy cannot be made, the update goes on with a warning.
4. Stops the panel.
5. Makes a backup of the panel's database and reads it back. If that fails, the update stops and the unchanged panel is started again.
6. Installs the new agent and checks that it answers as the new release.
7. Installs the new panel and checks that it is ready.
8. Records the new version and checks the installed files one last time.

You can close the browser once the update has started: it runs on the server. Come back to the page later to read the result.

### What the page shows

- **The status box** follows each step, then ends in one of three states:
  - **Update Complete**: the new release runs, and every check passed.
  - **Completed with Warning**: the new release is installed, but a last step (recording the version, removing the downloaded files, the final check) did not finish. Read the message.
  - **Update failed**, with a **Retry** button: see [When an update fails](#when-an-update-fails).
- **Security Verification** appears once a check has run:
  - **Preflight Boundary Check**: the downloaded files and the installed ones passed their checks before anything was stopped.
  - **Candidate Verification**: the new agent and panel were installed and answered.
  - **Rollback Verification**: runs only when the previous release had to be put back; **Pass** means it is back and answers.
  - **Final Boundary Check**: the installed files match the release. Shown in yellow when the update ended before it could run.
- **Update Logs**: each step with its time.
- **Release Verification**: see [the badge](#release-verification).

### Updates wait for a move or an import

An update is refused while websites are being moved to this server (**Migrate › Move a server here**) or an import runs (**Migrate**): the update would stop the agent under it. The page says why. Update once it has ended.

An update is also refused while another update runs (a PHP, OpenLiteSpeed or System Update, or a MariaDB backup): they share one lock.

## When an update fails

KiwiPanel puts the previous release back by itself:

- If a check fails before anything is replaced, nothing changes.
- If the panel cannot be stopped or the database backup fails, the unchanged panel is started again.
- If the new agent fails, the previous agent is put back and the panel started again.
- If the new panel fails, the previous agent and panel are both put back.

When the previous release is back and checked, the update removes its own downloaded files and the message ends "the update's stage was removed, so the update can be tried again". Press **Retry** when you have read why it failed.

When the previous release could not be proven back, or a check refused the downloaded files, they are kept for you to look at, and the next update is refused: see [Operator recovery required](#operator-recovery-required).

An alert, **A KiwiPanel update failed**, can tell you by email or a webhook (Settings › Notifications). Comes with the release after v0.9.51.

This is how the Update page looks after a panel update failed and the previous release was put back. **Candidate Verification** failed, **Rollback Verification** passed, and the **Final Boundary Check** did not run. The **Running Build Not Verified** badge is a separate check: it compares the running binary with the last update that installed successfully. It is red here because this server runs a development build. After a rollback to the release the updater last installed, it stays green.

![Update page after a failed update: "Panel update failed; paired rollback attempted", Candidate Verification FAIL, Rollback Verification PASS, Final Boundary Check NOT RUN](/static/update-rollback.png)

### The database is not rolled back

Putting the previous release back puts back the two program files only, never the database. If you need the database as it was before the update, restore the copy of KiwiPanel's state taken just before it:

```bash
kiwipanel panel restore before-update
```

It shows what it will replace and asks you to type `restore`; `kiwipanel panel restore undo` puts it back. See [Restore KiwiPanel](/features/backup-restore/#restore-kiwipanel). The update's own database backups (the newest 5) are also kept in `/opt/kiwipanel/data/update-backups/`.

Putting back is an attempt, not a promise. Read the final message and check both services before you try again:

```bash
sudo systemctl status kiwipanel kiwipanel-agent --no-pager
```

### Operator recovery required

**Update failed** with "An update stage is already pending; operator recovery required" (or "Stale or unfinished update stages present") means an earlier update left its files for you to look at. KiwiPanel does not remove them itself, because a refused check can mean the files were tampered with, and a rollback it could not prove can mean a broken server.

1. Check that the panel works and that both services are active (command above).
2. Read why the earlier update stopped:

   ```bash
   sudo cat /var/lib/kiwipanel/update/status.json
   kiwipanel log update -n 100
   ```

3. Make sure no update is running: `systemctl is-active kiwipanel-update.service` must not say `active` or `activating`.
4. When you are satisfied, remove the leftover files in a root shell:

   ```bash
   rm -rf /var/lib/kiwipanel/update/trusted/stages/run-* /var/lib/kiwipanel/update/trusted/ready
   systemctl reset-failed kiwipanel-update.service
   ```

5. Update again from **Updates › KiwiPanel Updates**.

Never delete `/run/kiwipanel/update.lock`. It is not a sign that an update is stuck: the system releases the lock when the process holding it ends, and deleting the file can let two updates run at once.

## Release verification

The **Release Verification** card is on **Updates › KiwiPanel Updates** and **System › Health Scan**; `kiwipanel check` prints it too. It compares the program running now with the record the updater wrote at its last successful update. It does not check the release's signature again.

| Badge | Meaning |
|---|---|
| **Release Signature Verified** (green) | The running program is the one the last successful update installed from a signed release. The signing key's name and the install time are shown. |
| **Provenance Unavailable** (grey) | No update has been recorded yet. A fresh install shows this until its first update. |
| **Running Build Not Verified** (red) | The running program is not the one the last successful update installed: it was replaced by hand, or a build other than that release runs. |
| **Provenance Record Invalid** (red) | The record `/var/lib/kiwipanel/update/release-provenance.json` is damaged or has the wrong owner or mode. |
| **Status Unknown** (grey) | The check could not run. See the panel's log. |

A failed update that put the previous release back leaves the badge as it was: the previous release is still the one last installed successfully. **Running Build Not Verified** after you replaced the program yourself is expected; the next update through the page records the new release and turns it green. A damaged record is also rewritten by the next successful update; never edit it by hand.

## Logs

- The **Update Logs** card on **Updates › KiwiPanel Updates**, and the **Update Logs** tab of **System › Logs**.
- `kiwipanel log update` (add `-f` to follow, `-e` for errors only), which reads `/var/log/kiwipanel/update.log`.
- The system journal: `journalctl -u kiwipanel-update.service` (installing) and `journalctl -u kiwipanel-agent.service` (downloading and checking).

## Who can do this

Administrators (not demo accounts) check for and apply updates from the page. The commands run in a root shell; `kiwipanel panel version` and `kiwipanel panel restore` need root.

## Troubleshooting

| Symptom | What to do |
|---|---|
| "Failed to check for updates" | Check that the server reaches GitHub: `curl -fsS https://api.github.com/repos/kiwipanel/install/releases/latest \| head`. Then read `kiwipanel log update`. |
| "a move from another server is running here" or "an import is running here" | Update when it has ended. |
| "another update is already running" | Wait for the PHP, OpenLiteSpeed or System Update, or the MariaDB backup, to finish. |
| "operator recovery required" | Follow [Operator recovery required](#operator-recovery-required). |
| The page reloaded but shows no result | A reloaded panel only proves the panel answers. Open **Updates › KiwiPanel Updates** and read the result, or `status.json`. |
| **Completed with Warning** | The new release runs. Read the message; if the next update is refused, see [Operator recovery required](#operator-recovery-required). |
| The new panel does not start and the update rolls back | Read the message and the journal. Until KiwiPanel promises to keep data across releases, a release that changes the database's shape cannot start on an older install's database: its release notes say when a reinstall is needed. |
| **Running Build Not Verified** | See [Release verification](#release-verification). |

<details>
<summary>For operators: how the update runs on the server</summary>

The panel itself never writes the update's files. **Apply Update** asks the root agent, which downloads and checks the release into a root-only folder, `/var/lib/kiwipanel/update/trusted/stages/`, then writes the marker `/var/lib/kiwipanel/update/trusted/ready`. The path unit `kiwipanel-update.path` sees the marker and starts `kiwipanel-update.service`, which runs `kiwipanel panel update apply` as root to install the release. Never run that command or start that service by hand. It is normal for `kiwipanel-update.service` to show `inactive (dead)` after an update; only `kiwipanel-update.path` is enabled.

The page's progress comes from `/var/lib/kiwipanel/update/status.json`, which root writes and the panel only reads. The previous program files are kept as `/opt/kiwipanel/bin/kiwipanel.bak` and `kiwipanel-agent.bak` during an update. Every start the updater makes clears a unit's start limit first (`systemctl reset-failed`), so a panel that crashed repeatedly can still be started again by a rollback. Preparation and installation take the lock `/run/kiwipanel/update.lock`.

The bootstrap installer is not an updater: on an installed server, update from the page.

</details>
