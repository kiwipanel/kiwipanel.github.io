---
title: "Rescue Token"
description: "The secret that unlocks root-level changes in the panel: what it guards, how to unlock with it, how long an unlock lasts, and how to make a new one."
lastUpdated: 2026-12-16
---

The **rescue token** is a secret that unlocks the changes in the panel that decide how `root` gets into the server, and the tools that act as `root`. Without it, a person logged in to the panel cannot add a key to root's account or open a root shell.

The panel asks for it only when a change needs it. Typed once, it unlocks your session for a short time.

## When you get it

The installer shows the token **once**, at the end of the installation, together with the login address, the admin password and the backup decryption key. Keep it in a password manager.

The installer makes a token only when it runs in a terminal it can print to. When it runs without one (cloud-init, `ssh host 'bash install'`, or with no session), it makes none and says:

```text
Rescue token:           none yet. Make one with: kiwipanel rescue-token rotate
```

Then make one yourself, as shown in [Make a new token](#make-a-new-token).

The token is 43 characters long and is never chosen by a person. It is never written to a file or a log.

## What needs it

| Where | What asks for the token |
|---|---|
| **Security › SSH Keys** | Adding, deleting or repairing one of root's SSH keys |
| **Security › SSH Settings** | Every change: the SSH port, and password login on or off |
| **Security › Firewall** | Turning the firewall on or off (firewall rules do not need it) |
| **System › Terminal** | The rescue terminal: a root shell in the browser |
| **System › File Manager** | The rescue file manager: root's files, from `/` |
| **Backups › Off-server copies** | Replacing the backup decryption key made at install, and changing the key or turning encryption off without the current key |
| **Migrate › Move this server away** | Starting a direct move, which lets the new server log in to this server, read-only, to fetch the move's encrypted copies |

The last rule covers file access in general: any file operation that acts as an account other than a website's own user needs the token. A website's own file manager acts as that website's user, so it never asks.

:::note[Confirming or undoing never asks]
A port or password-login change waits 30 seconds for you to press **Confirm**, and goes back by itself if you do not. Confirming, or going back, never asks for the token, even when the unlock ended in between. You can always undo.
:::

## Who can unlock

Only the **root administrator** (the first admin) can enter the rescue token. Any other administrator who tries gets "Only the root administrator can enter the rescue token".

## Unlock in the panel

1. Make a change that needs the token, or open **System › Terminal** or **System › File Manager**.
2. A **Rescue token** dialog says why the change needs it. Paste the token and press **Unlock**. The terminal and file manager show the same field on the page itself.
3. The change goes on by itself.

![The Rescue token dialog over the SSH Settings page: "This change decides how root gets into this server: enter the rescue token", the token field, the hint to run kiwipanel rescue-token rotate in a root shell if it is lost, and the buttons Cancel and Unlock](/static/rescue_token.png)

One unlock covers your whole session. Unlock in the terminal, and adding a key on **SSH Keys** a minute later asks nothing. The rescue terminal and file manager skip their token field while your session is unlocked.

![The Rescue File Manager before it opens: a warning that it has root access to the whole filesystem, the Rescue Token field with the same hint for a lost token, and the buttons Cancel and Open File Manager](/static/rescue_file_manager.png)

### How long an unlock lasts

- **15 minutes** after its last use. Each change that needs the token, and each key typed in the rescue terminal, counts as use. Output on the screen does not, and neither does a page that is only open.
- **60 minutes** at most, whatever the use.

While your session is unlocked, the top bar shows:

```text
Rescue unlocked · N min left · Lock now
```

On a small screen, where the top bar is hidden, it floats at the bottom right instead. Press it to lock at once.

Typing the token again while you are unlocked, or after the unlock ran out, starts a fresh 15 and 60 minutes.

### What ends an unlock

| Event | Effect |
|---|---|
| 15 minutes without use, or 60 minutes in all | The unlock runs out. The next change asks for the token again. |
| **Lock now** in the top bar | Ends at once. |
| Logging out | Ends at once. |
| **Lock** in the sidebar | Ends at once (it also locks the whole panel; see [Lock Mode](/features/lockmode/)). |
| A new token made with `kiwipanel rescue-token rotate` | Every unlock made with the old token ends at once. |
| The agent restarts (for example during an update) | Every unlock ends. |

### What happens to an open rescue terminal

- When the unlock **runs out**, the terminal is locked. The command in it keeps running, but nothing can be typed or seen, and the terminal's idle time still counts: when it passes (**Settings › General**), the terminal is closed with everything it started. See [Rescue terminal](/system/rescue-terminal/). Its output is kept, the last 1 MiB of it. Enter the token again and the terminal comes back with that output.
- When the unlock is **ended** (Lock now, Lock, logging out, a new token), the terminal is closed.
- A terminal still locked a day after its unlock began is closed.

### Wrong tokens

A wrong token gets "That is not the rescue token." From one address, the panel accepts at most 5 tries a minute. After 5 wrong tokens within 15 minutes, that address is blocked for 30 minutes.

If you set up alerts (**Settings › Notifications**, coming in the release after v0.9.51), each unlock sends the alert **The rescue token was used**, with the administrator's name and address. It is on by default. If it was not you, make a new token at once.

## Make a new token

In a root shell on the server (SSH, or your provider's console):

```bash
kiwipanel rescue-token rotate
```

It shows the new token once:

```text
=== New rescue token ===

  <the new token>

Keep it somewhere safe (a password manager): it is shown only now.
The previous token no longer works.
Every unlock made with the old token has ended, and open rescue terminals were closed.
```

The old token stops working at once.

The command refuses to run:

- as any user but root: "run this as root";
- without an interactive terminal: the token is shown on the screen only, never written to a file or a log;
- inside the panel's rescue terminal (**System › Terminal**): rotating closes that terminal, and the new token would close with it. Use SSH or your provider's console.

## Check whether a token is set

```bash
kiwipanel rescue-token status
```

It answers one of:

- "A rescue token is set. It is stored only as a hash and cannot be shown again; kiwipanel rescue-token rotate makes a new one."
- "No rescue token is set. Make one with: kiwipanel rescue-token rotate"
- "The rescue token file cannot be trusted: …", when the file is not root's alone. Make a new token.

It also runs as root only. It can never show the token: the server does not keep it.

## Lost the token?

Make a new one. You need root on the server, through SSH or through your provider's console (VNC, serial or web console):

```bash
kiwipanel rescue-token rotate
```

Nothing else is lost: the new token works at once, and the old one is gone for good.

If you cannot get a root shell over SSH at all (for example no key works any more), use your provider's console. [SSH Keys and SSH Settings](/features/ssh/#when-no-key-works) says how to get back in.

After restoring KiwiPanel's own backup on a new server with `kiwipanel panel restore`, make a token there too: KiwiPanel's own backups do not hold it.

## Where it is kept

The server keeps only the token's SHA-256 hash, in `/var/lib/kiwipanel/rescue/token.sha256` (owned by root, mode `600`, in a folder only root can open). See [Locations](/introduction/locations/#the-rescue-token).

:::note[Why a token?]
The panel is the part of KiwiPanel that faces the internet. If it were ever taken over, it could otherwise add its own key to root's account or open a root shell. The token is checked by KiwiPanel's root agent, not by the panel, and the panel cannot read the hash. A taken-over panel cannot read the token, forge it or skip the check.
:::
