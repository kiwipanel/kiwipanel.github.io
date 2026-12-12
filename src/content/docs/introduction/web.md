---
title: "First login"
description: "Open the panel for the first time, find the passcode and password again, and the few commands you need in a root shell."
lastUpdated: 2026-12-12
---

How to open the panel after installation, and how to get back in when you have lost the passcode or the password.

## Quick start

1. Open `https://<server IP>:8443/<passcode>` in your browser.
2. Accept the certificate warning (the certificate is self-signed; see [Opening the panel](/introduction/install/#opening-the-panel-self-signed-certificate)).
3. Sign in with the username and password the installer printed.

## What the installer prints

At the end of the installation, the installer prints once:

- **Login at**: `https://<server IP>:8443/<passcode>`.
- **User**: the root administrator's username, `kp_` followed by 8 characters.
- **Password**: its password.
- **Rescue token**: asked for before root-level changes (see [Rescue Token](/features/rescue-token/)).
- **Backup decryption key**: opens this server's encrypted off-server copies (see [Backups and Restore](/features/backup-restore/)).

Save all of them at once. The password, the rescue token and the backup decryption key are not kept on the server and are never shown again.

:::note[No terminal, no secrets]
The installer prints these only to a terminal. When it runs without one (cloud-init, a script run through `ssh host '…'`, or with its output sent to a log file), it prints none of them, says where to get each, and makes no rescue token and no backup decryption key. Get them with the commands below.
:::

## The passcode

The passcode is the last part of the address. Without it, the panel answers **404 Not Found**, so a scanner cannot tell a panel is there. Once you have opened the address with the passcode, the sign-in page stays open in that browser for 24 hours.

To read it again, in a root shell:

```bash
cat /opt/kiwipanel/meta/passcode
```

To make a new one (the old address stops working, and the panel restarts):

```bash
kiwipanel passcode rotate
```

## The password

If you lost the password, open a root shell on the server and run:

```bash
kiwipanel password
```

It asks for confirmation, then gives the root administrator a new password and prints the username and the password once. When there is no administrator at all, it makes one. The sign-in page's **I forgot password** link says the same. See [Reset Admin Password](/features/resetpassword/).

After 5 wrong passwords in 15 minutes, sign-in from that address is blocked for 15 minutes.

## A trusted address

The IP address with port 8443 always shows a certificate warning. You can give the panel a hostname of its own, with a free Let's Encrypt certificate and no port: `https://panel.example.com/<passcode>`. The IP address keeps working. See [The Panel at Your Own Domain](/introduction/domain/).

## The command line

Nearly everything is done in the panel. The `kiwipanel` command, run as root on the server, is for checks, repairs, recovery and the few things that must not depend on the panel. Run `kiwipanel --help` for the full list.

| Command | What it does |
|---|---|
| `kiwipanel status` | Whether the panel's service runs. |
| `kiwipanel start`, `stop`, `restart` | Start, stop or restart the panel. |
| `kiwipanel check` | Checks services, configuration, ports, folders and security. |
| `kiwipanel password` | A new password for the root administrator. |
| `kiwipanel passcode rotate` | A new passcode. |
| `kiwipanel rescue-token rotate` | A new rescue token. `status` says whether one is set. |
| `kiwipanel panel version` | The installed version and its commit. |
| `kiwipanel panel backup` | A copy of KiwiPanel's own state now; `panel backup list` lists the copies. |
| `kiwipanel panel restore <copy>` | Puts KiwiPanel's own state back from a copy (`undo` undoes the last restore). |
| `kiwipanel log` | The panel's service log from the journal (`log install`, `log update` for the install and update logs). |
| `kiwipanel repair vhosts` | Checks the websites' web server configuration and repairs what it can. |
| `kiwipanel support generate` | A 4-hour token for someone helping you to read the full health report. |
| `kiwipanel maintain lock`, `unlock` | Turns the web interface off, then on again. |

The `kiwi` command is a small diagnostic tool that works even when the panel does not: `kiwi status`, `kiwi logs`, `kiwi backup list`, `kiwi restore`. See [the `kiwi` command](/reference/kiwi/), and [The kiwipanel command](/reference/cli/) for every command.

## Troubleshooting

| What you see | What to do |
|---|---|
| **404 Not Found** at `https://<server IP>:8443/` | Add the passcode to the address. |
| **404 Not Found** with the passcode | The passcode is wrong or was rotated. Read it again with `cat /opt/kiwipanel/meta/passcode`. |
| *"Client sent an HTTP request to an HTTPS server"* | Use `https://`, not `http://`. |
| The page does not load at all | Check that port 8443 is open in the firewall and that `kiwipanel status` says the panel runs. |
| "Too many failed login attempts" | Wait 15 minutes, or reset the password with `kiwipanel password`. |
| The sign-in page is gone a day later | Open the address with the passcode again. |
