---
title: "Lock Mode"
description: "Turn the panel's web interface off and on again from the command line, or lock it from the sidebar, without stopping any service or touching your websites."
lastUpdated: 2026-12-12
---

**Lock mode** turns off KiwiPanel's web interface while the server, the panel's services and every website keep running. Use it when you will not need the panel for a while, or when you suspect someone else has a way in.

## Quick start

In a root shell on the server:

```bash
kiwipanel maintain lock      # turn the web interface off
kiwipanel maintain unlock    # turn it back on
```

The change takes effect on the next request: no restart is needed.

## What lock mode does

While the panel is locked, every request to it gets `503` and the text "KiwiPanel is temporarily unavailable (maintenance mode)." That covers:

- the login address on port 8443, `https://<IP>:8443/<passcode>`;
- the panel's own address, if you set one (see [The Panel at Your Own Domain](/introduction/domain/));
- every page, form and background request of the panel, the status endpoint `/api/status` included. An uptime monitor that watches the panel reports it down.

What it leaves alone:

- **Websites.** They are served by OpenLiteSpeed, not by the panel, and answer as before.
- **Services.** The panel, its agent, OpenLiteSpeed and MariaDB keep running. Scheduled backups, off-server copies and other background work go on.
- **Sessions.** `lock` does not sign anyone out. A person who was signed in sees the 503 page while the panel is locked, and is signed in again once it is unlocked, as long as the session has not expired.
- **The command line.** Every `kiwipanel` and `kiwi` command keeps working.

Lock mode is a file: while `/opt/kiwipanel/meta/hidden` exists, the panel is locked. `unlock` removes it.

## Turn the panel off

```bash
kiwipanel maintain lock
```

The command says the interface is now hidden and tells you to run `kiwipanel show` to undo it. That command does not exist: use `kiwipanel maintain unlock`.

## Turn the panel on again

```bash
kiwipanel maintain unlock
```

It prints "KiwiPanel web interface is now active." Running it when the panel is not locked does no harm.

## Lock from the sidebar

**Lock** in the sidebar locks the panel from the browser, for example when you leave your desk or think your session was seen by someone else.

1. Press **Lock** at the bottom of the sidebar, above **Logout**.
2. The **Lock Panel** window says that web access will be restricted, and that you get back in through SSH, as root, with `kiwipanel maintain unlock`.
3. Press **Lock Panel**.

Pressing it does three things:

- signs you out, and ends your rescue unlock if one was live (see [Rescue Token](/features/rescue-token/));
- writes a "panel lock" line, with your username and address, to the security log, `/var/log/kiwipanel/security.log` (**System › Logs**, tab **Security Logs**);
- turns lock mode on for everyone, exactly as `kiwipanel maintain lock` does.

Other administrators are not signed out; they see the 503 page until the panel is unlocked. There is no way to unlock from the browser: only `kiwipanel maintain unlock` in a root shell brings the panel back. Make sure you can reach the server over SSH, or through your provider's console, before you press it.

## Known limitation

`kiwipanel maintain lock` writes its file into `/opt/kiwipanel/meta`, a folder the panel's own account may write, and it follows a symbolic link it finds there. If the panel were taken over, a link planted as `hidden` would make the command overwrite another file as root. If you are locking the panel because you think it was taken over, check first that the file is not a link:

```bash
ls -l /opt/kiwipanel/meta/hidden
```

When that shows a line starting with `l`, do not run `lock`: stop the panel's service with `kiwipanel stop` instead (`kiwipanel start` brings it back). `unlock`, and the sidebar's **Lock**, do not have this problem.

## Who can do this

- `kiwipanel maintain lock` and `unlock`: root on the server. Every `kiwipanel` command refuses to run as another user.
- **Lock** in the sidebar: every administrator. Website owners do not see it; a demo account sees it, but pressing it is refused.

All the commands are listed in [the kiwipanel command](/reference/cli/#turning-the-web-interface-off).

## Troubleshooting

| Problem | What to do |
|---|---|
| The panel answers "KiwiPanel is temporarily unavailable (maintenance mode)." | It is locked, by `lock` or by someone pressing **Lock** in the sidebar. Run `kiwipanel maintain unlock` as root. |
| `kiwipanel show: unknown command` | The message after `lock` names a command that does not exist. Use `kiwipanel maintain unlock`. |
| "this command must be run as root" | Log in as root, or run it with `sudo`. |
| The panel still answers after `lock` | Check the file exists: `ls -l /opt/kiwipanel/meta/hidden`. If `lock` printed an error, it could not write there. |
| The panel still answers 503 after `unlock` | Check that `/opt/kiwipanel/meta/hidden` is gone. If it is, the panel itself may be down: run `kiwipanel status`. |
