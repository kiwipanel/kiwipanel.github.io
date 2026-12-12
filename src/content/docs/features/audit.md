---
title: "Security Audit Log"
description: "SSH logins and failures, sudo commands and login sessions on the server, read from the system journal, in Security › Audit Log."
lastUpdated: 2026-12-12
---

**Security › Audit Log** shows who logged in to the server over SSH, who failed to, which commands ran with `sudo`, and the login sessions the system opened and closed. It reads the operating system's journal: these are the server's own records, not the panel's.

What people do in the panel (websites created, settings saved, backups) is in **Recent Activities** in the sidebar, not here.

## Quick start

1. Open **Security › Audit Log**. It shows the last 24 hours, newest first.
2. To look for attacks, pick **SSH failures** under **Event Type** and press **Apply Filters**.
3. To follow live, turn on **Auto-refresh**.

## What it shows

Each row has the time, the type, the user, the source address (for SSH), the log line itself, and a tick or a cross. Failed events are red.

| Type | What it is |
|---|---|
| **SSH Login** | A successful SSH login, with the user and the address it came from. |
| **SSH Fail** | A failed SSH login: a wrong password, an unknown user, a refused key. |
| **Sudo** | A command run with `sudo`, and by whom. |
| **Auth** | A login session opened or closed (from `systemd-logind`). |

SSH lines are taken only when sshd itself wrote them as root, so another user on the server cannot add fake logins to this list. On newer systems sshd logs as `sshd-session`; both names are read.

## Filters

- **Event Type**: All Events, SSH logins and failures, SSH logins (successful only), SSH failures, Sudo, or Authentication.
- **Time Range**: the last hour, 6 hours, 24 hours, 7 days or 30 days.
- **User**: one user name, exactly (upper or lower case does not matter). Auth events carry no user, so they disappear when you filter by user.

Press **Apply Filters** after changing them.

## Pages and counts

The log loads 100 entries at a time. **Older entries** at the bottom loads the next 100. A line under the table says whether there is more, or that everything in the time range is shown.

The three counts at the top, **Shown**, **Failed (shown)** and **Successful (shown)**, count only the entries loaded on the page, not the whole time range. A journal cannot be counted quickly, so the page does not try.

On a busy server, a search for something rare may stop before it fills a page: the line under the table then says how many journal lines it read and that older entries may remain. Press **Older entries** to go on.

**Auto-refresh** reloads the first page every 10 seconds.

## How far back it goes

KiwiPanel stores nothing for this page. It shows what the journal still holds, so its history ends where the journal's does. The **Journal** card under **Settings › Server**, **Resources** tab, shows the journal's size, whether it is kept across reboots, and the size limit you can change. See [Server Settings](/features/settingserver/#journal).

## Who can do this

Every administrator can see the Audit Log. Nothing on it can be changed.

## Troubleshooting

| What you see | What to do |
|---|---|
| "No audit events found for the selected filters." | Widen the time range or choose **All Events**. A fresh server may have no SSH failures yet. |
| Nothing before the last reboot | The journal is not kept across reboots on this server (**Persistent: No** on the Journal card). Make `/var/log/journal` exist (`mkdir -p /var/log/journal && systemctl restart systemd-journald`) to keep it. |
| "The search stopped after … journal lines" | The journal is large. Press **Older entries**, or narrow the time range. |
| A banned address | Look up its attempts with **SSH failures**, then see [Fail2ban Management](/features/fail2ban/). |
