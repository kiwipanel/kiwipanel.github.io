---
title: "SSH Keys and SSH Settings"
description: "See and manage the keys that let root log in over SSH, change the SSH port and password login safely, and get back in when no key works."
lastUpdated: 2026-12-18
---

Two pages, **Security › SSH Keys** and **Security › SSH Settings**, decide who can log in to the server as `root` over SSH:

- **SSH Keys** lists every key that lets `root` log in, with when each last logged in, and adds, deletes and repairs keys in `/root/.ssh/authorized_keys`.
- **SSH Settings** shows the SSH port and password login as sshd runs with them now, moves SSH to another port and turns password login on or off.

Both pages read the server itself (the key files, `sshd -T`, the ports sshd listens on), never a copy kept by the panel.

Website and client users have no SSH login of any kind from the release after v0.9.52: a key placed by hand in a website user's `~/.ssh` stops working, git deploy keys included. People who need a website's files use its [SFTP](/website/sftp/) tab.

![An image](/static/ssh_setting.png)

The first half of this page is practical: how to set it up, what to watch out for and what to do when you are locked out. The second half, [Screen by screen](#screen-by-screen), describes every part of the two pages.

## Set this up once

1. **Add your own key.** On your computer, make a key pair if you have none, and copy the **public** half:

   ```bash
   ssh-keygen -t ed25519 -C "laptop"
   cat ~/.ssh/id_ed25519.pub
   ```

2. **Add it.** Open **Security › SSH Keys**, press **Add SSH key**, paste the public key, give it a name, and press **Add key**. Enter the [rescue token](/features/rescue-token/) when the page asks.
3. **Check it is listed** with the name you gave it.
4. **Test it from a new terminal** before you close the one you have:

   ```bash
   ssh -i ~/.ssh/id_ed25519 root@<server>
   ```

5. **Only then** consider turning password login off on **Security › SSH Settings**.

:::tip[Keep the private key whole]
The private key file (`id_ed25519`, without `.pub`) must keep its line breaks, exactly as `ssh-keygen` wrote it. A key pasted into one line, or into a field of an SSH client that joins lines, fails with errors such as `CouldNotReadKey` or `invalid format`, while the server side is fine.
:::

## The rescue token

Adding, deleting or repairing one of root's keys, and every change on **SSH Settings**, first ask for the [rescue token](/features/rescue-token/) unless the rescue unlock is already open. The token was shown once, at the end of the installation; `kiwipanel rescue-token rotate` in a root shell makes a new one. Confirming or undoing a port or password-login change never asks for it: you can always go back.

## Things to pay attention to

### Keep a way in before you remove one

The page refuses to delete the **last** key that lets root in, unless root can certainly still log in with a password. Even so:

- Before you delete a key, or turn password login off, make sure another key works **from a new terminal**.
- When the key you are deleting last logged in from the address your browser is on now, the dialog says **This looks like the key you use from here** and asks for a second tick, **I have another way in. Delete it.**

### Deleting a key does not close open sessions

A terminal that is already logged in with a key stays logged in after the key is deleted. Only **new** logins are refused. To end a session, close it in your SSH client, or end it on the server.

### A password that is locked is no way in

Many cloud images lock root's password. Then turning **password login on** in SSH Settings still lets nobody in with a password: the page counts root's password as a way in only when it is set and not locked. Set one in a root shell with `passwd` first, if you need it.

### A firewall outside the server cannot be checked

When you move SSH to another port, KiwiPanel opens the new port in the server's own firewall (ufw or firewalld). A firewall at your provider (security groups, a cloud firewall) is outside the server: open the new port there **before** you change it.

## When no key works

If root can only log in with a key (password login off, or root's password locked) and no key works any more, there is no way in over SSH. For example, the keys file got permissions sshd refuses: the page then says **sshd ignores this file**.

1. Open your provider's **console** (VNC, serial or web console) and log in as root there.
2. If you no longer have the rescue token, run `kiwipanel rescue-token rotate` there and keep the new one.
3. On **Security › SSH Keys**, press **Repair permissions**, or add a new key, and enter the rescue token when the page asks.

:::caution
Repair makes sshd read the file again, so **every** key in it starts to work. Look at the list before you repair, and delete any key you do not recognise right after.
:::

If the panel itself does not answer, fix it from the console instead:

```bash
chmod 700 /root/.ssh
chmod 600 /root/.ssh/authorized_keys
chown -R root:root /root/.ssh
```

## Screen by screen

### SSH Keys

The table lists every key of every file sshd reads for `root`: `/root/.ssh/authorized_keys`, and any other file named by `AuthorizedKeysFile` in sshd's configuration.

- **Name**: the key's comment in the file (for example `laptop`). Under it, a grey line says when the key was last used (see [Last used](#last-used)).
- **Type**: Ed25519, ECDSA, RSA with its size, and so on.
- **Fingerprint**: `SHA256:…`, the same as `ssh-keygen -lf` prints and as sshd logs.
- **File**: the file and line the key is on. Keys in a file the page cannot change say **read-only here**.

Below the table, each file sshd reads is named, with whether it is managed on this page.

A key is shown as a way in only when sshd would accept it: in a file sshd reads and does not ignore, of a kind sshd accepts, and **without options** such as `command=` or `from=` in front of it. Other keys are listed, marked, and never counted.

Only `/root/.ssh/authorized_keys` can be changed here, and only when sshd reads it. Keys in other files are shown read-only.

#### Add a key

- **Public key**: one public key (the `.pub` file). Ed25519, ECDSA, or RSA of at least 2048 bits. DSA keys are refused, as are keys with options.
- **Name** (optional): saved as the key's comment. Empty keeps the comment the key already has.

The key is written as one line, in the same form `ssh-keygen` writes. A key that is already in the file is refused with **This key is already there**, naming its line.

#### Delete a key

The key is removed by its **fingerprint**, so a file changed meanwhile never loses the wrong line. The dialog names the key and, when it looks like yours, asks for the second tick described above.

#### Last used

Shown under each key's name. It comes from sshd's own log lines (`Accepted publickey for root … SHA256:…`) of the last 30 days, read at most once a minute.

- **Last used … from …**: the newest login with that key. **(the address you are on now)** is added when it came from your browser's address. Demo accounts see no address.
- **No login seen in sshd's log since …**: no login in the days the log still holds. It does **not** prove the key is unused: logs are rotated, and a server that was reinstalled has none.

#### Repair permissions

Shown next to a file sshd ignores. With `StrictModes` (sshd's default), sshd ignores a keys file that other users can write, or that sits in such a folder up to root's home. Repair sets `/root/.ssh` to `700` and the file to `600`, both owned by root, and takes write access for group and others off root's home folder. A link in place of any of them is refused, never followed. Needs the [rescue token](/features/rescue-token/).

#### How a change is written

Every add, delete and repair rewrites the **whole** file: a new file is written beside it, compared with the original once more, then renamed over it, with permissions `600`. A file that changed on the disk in the meantime is not overwritten: try again.

### SSH Settings

The values come from sshd's real configuration (`sshd -T`) and from the ports it actually listens on, never from `sshd_config` alone. If sshd's configuration cannot be read, the page says so and refuses changes; it never guesses.

#### Change Port

1. Type the **New Port** and press **Change Port**.
2. KiwiPanel shows what it will do, then:
   - opens the new port in the firewall;
   - when SELinux is enforcing, labels the port for SSH (KiwiPanel's installer leaves SELinux permissive, so this is usually skipped);
   - moves sshd to the new port. On Ubuntu 22.10 and later, SSH is started by `ssh.socket`, which is moved too.
3. **Confirm** appears only when SSH listens on the new port alone and answers on it.
4. **Open a new terminal and log in on the new port** (`ssh -p <port> root@<server>`), keeping your current one open.
5. Press **Confirm**. The old port is then closed in the firewall.

:::danger[Without Confirm, it goes back]
If you do not press Confirm within **30 seconds**, everything goes back by itself: the old port, the firewall and the files. This is what saves you when the new port is blocked somewhere KiwiPanel cannot see.
:::

The firewall never closes a port SSH still listens on.

#### Password login

The **Status** line says:

- **Enabled — users can log in with passwords**: a password works (root's included, if it is set and not locked).
- **Disabled (Key-only) — more secure**: shown only when **both** password and keyboard-interactive login are off. With PAM, keyboard-interactive is a password prompt under another name, so turning passwords off turns it off too.

The button is **Disable Password Auth (Key-only)** or **Enable Password Auth**. It works like a port change: a preview, then 30 seconds to test a new login and press **Confirm**, or it goes back by itself. Before turning passwords off, read [Keep a way in](#keep-a-way-in-before-you-remove-one).

#### Where a setting is written

sshd keeps the **first** value it reads for most settings, and on many servers it reads the files in `/etc/ssh/sshd_config.d/` before `sshd_config`. So KiwiPanel writes a setting into `/etc/ssh/sshd_config.d/00-kiwipanel.conf` when that folder is read first, and into `sshd_config` otherwise. After every change, the configuration is checked (`sshd -t`), applied and **read back**. If another file still wins, everything is put back and the page names the file and line that wins, so you can change it there.

`Port` is different: every `Port` line adds a port. A port change leaves exactly one `Port` line in the whole configuration.

## Who can do this

- **Root administrator only**: add, delete and repair root's keys, change the SSH port, turn password login on or off, each with the rescue unlock. The firewall's on/off switch is the root administrator's too.
- **Other administrators**: see both pages; the buttons are greyed out, and the server refuses the request if it is sent anyway. Firewall rules and fail2ban stay open to every administrator.
- **Demo accounts**: see both pages, without the addresses of past logins.

## Commands

| Command | What it does |
|---|---|
| `sshd -T` | What sshd runs with now; this is what the pages read |
| `ssh-keygen -lf /root/.ssh/authorized_keys` | Each key's fingerprint, to compare with the page |
| `journalctl SYSLOG_IDENTIFIER=sshd SYSLOG_IDENTIFIER=sshd-session \| grep Accepted` | The logins **Last used** is read from |

<details>
<summary>Files KiwiPanel uses</summary>

| Path | What it is |
|---|---|
| `/root/.ssh/authorized_keys` | Root's keys; the only file the page changes |
| `/etc/ssh/sshd_config.d/00-kiwipanel.conf` | The settings KiwiPanel changed, when that folder is read first |
| `/var/lib/kiwipanel/rollback/` | How to undo a port change during its 30 seconds (root only, `700`) |

</details>

## Questions

<details>
<summary>I deleted a key and can still log in with it.</summary>

You are using a session that was open before the delete; it stays open. Close every window of your SSH client and try a **new** login: it is refused.

</details>

<details>
<summary>The page says "sshd ignores this file".</summary>

The file or a folder above it can be written by someone other than root, so sshd refuses to trust it, and none of its keys work. Press **Repair permissions** and enter the [rescue token](/features/rescue-token/) when the page asks.

</details>

<details>
<summary>I turned password login on and still cannot log in with a password.</summary>

Root's password is probably locked, as on many cloud images. Set one with `passwd` in a root shell. Also check that no `Match` block or `AuthenticationMethods` line in sshd's configuration requires a key.

</details>

<details>
<summary>The port change was refused with a file and line.</summary>

Another file sets the port too, in a way KiwiPanel will not overwrite (for example your own `ssh.socket` override). Change it there, or remove it, and try again.

</details>

<details>
<summary>A key I added does not work.</summary>

Compare its fingerprint on the page with `ssh-keygen -lf ~/.ssh/id_ed25519.pub` on your computer. If they differ, you added another key. If they match, check that your SSH client uses that private key (`ssh -v` names the keys it offers).

</details>
