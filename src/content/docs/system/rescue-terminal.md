---
title: "Rescue Terminal and File Manager"
description: "A root shell and a root file manager in the browser, for repairing the server, opened with the rescue token."
lastUpdated: 2026-12-12
---

**System › Terminal** and **System › File Manager** give the root administrator a root shell and root file access in the browser, for repairing the server when SSH is not at hand.

Both open only with the **rescue token**. How the token and the **rescue unlock** work is explained in [Rescue Token](/features/rescue-token/); this page covers the two tools.

## Quick start

1. Open **System › Terminal** (or **System › File Manager**).
2. Paste the rescue token into **Rescue Token** and press **Connect to Terminal** (or **Open File Manager**). If your session is already unlocked, the page skips this and connects at once.
3. Work as `root`. Close the page when you are done, or press **Lock now** in the top bar.

## The rescue terminal

**System › Terminal** (titled **Rescue Terminal — Root Access**) is a login shell for `root`, starting in `/root`. Unlike a website terminal, it has no sandbox and no list of allowed commands: it can do anything root can.

A few destructive command lines are still stopped before they reach the shell, such as `rm -rf /` or removing a whole system folder like `/etc`. The terminal says so and the command does not run.

The header has **Clear terminal** and **Toggle fullscreen**, and a status badge: **Connected**, **Locked** or **Disconnected**.

### When it locks and when it closes

Two clocks apply:

| Clock | What happens |
|---|---|
| The **rescue unlock** ends (15 minutes after its last use, 60 minutes at most) | The terminal is **locked**. A command already running keeps running, but nothing can be typed or seen. Its output is kept, the last 1 MiB of it. Enter the token again and the terminal comes back with that output. |
| **Close a terminal after** on **Settings › General** (20 minutes by default) runs out with nothing typed | The terminal **closes**. The shell is stopped, and so is any command still running in it. Reload the page for a new one. |

Typing counts as use for both; output on the screen does not. A locked terminal cannot be typed in, so its idle time keeps running: with the default settings, a terminal left alone locks after 15 minutes and closes 5 minutes later.

Lock now, the sidebar's Lock, logging out or a new token close the terminal at once. See [What happens to an open rescue terminal](/features/rescue-token/#what-happens-to-an-open-rescue-terminal).

:::tip[Long jobs]
When the terminal closes, every process started from it is stopped, background jobs and `nohup` included. A command that must outlive the terminal (a large copy, an update) needs a session of its own. Start it as a systemd unit, for example `systemd-run --unit=myjob <command>`, and follow it with `journalctl -u myjob -f`.
:::

### Every session is recorded

Each session and the commands typed in it are listed on **System › Logs**, tab **Terminal Sessions**, as **Global Terminal**. See [Logs](/features/log/#terminal-sessions).

## The rescue file manager

**System › File Manager** (titled **Rescue File Manager — Root Access**) shows the whole filesystem from `/`, working as `root`. The toolbar says "Managing files as root".

It works like a website's file manager: browse, edit in the code editor, upload, **Fetch URL**, download, compress and extract, search, **Permissions** and **Ownership**, and **Move to Trash**. See [File Manager](/features/filemanager/).

Every action needs a live rescue unlock. When the unlock has ended, the next action asks for the token in a dialog, then goes on.

:::caution
Nothing protects system files here. A wrong permission on `/etc/ssh`, or a deleted file under `/usr`, can lock you out of the server. Prefer editing a copy, and keep an SSH session open while you change anything that controls logins.
:::

## Who can do this

Only **the root administrator**, with the rescue token. Other administrators see the menu items, but the token is refused: "Only the root administrator can enter the rescue token". Website owners do not see the **System** menu.

Every unlock with the token sends the alert "The rescue token was used" when [notifications](/settings/notifications/) are set up.

## Troubleshooting

| Problem | What to do |
|---|---|
| "Only the root administrator can enter the rescue token" | Log in as the root administrator. |
| The token is refused | Paste it again, without spaces. After 5 wrong tokens in 15 minutes your address is blocked for 30 minutes. See [Wrong tokens](/features/rescue-token/#wrong-tokens). |
| The token is lost | In a root shell (SSH or your provider's console): `kiwipanel rescue-token rotate`. See [Lost the token?](/features/rescue-token/#lost-the-token). |
| The badge says **Locked** | The rescue unlock ended. Enter the token again; the output kept while locked follows. |
| "Closed after N minutes without typing" | The idle time on **Settings › General** ran out. Reload the page. A command that was running was stopped. |
| "Earlier output was dropped while the terminal was locked…" | More than 1 MiB was printed while it was locked; only the last 1 MiB was kept. |
| The badge says **Disconnected** at once | Check the agent in a root shell: `systemctl status kiwipanel-agent`. |
| A command line is refused with a warning | It matches a destructive pattern. Run it over SSH if you really mean it. |
