---
title: "SFTP"
description: "Upload and download a website's files with an SFTP program: one key per person, locked into the website's folder, never a shell."
lastUpdated: 2026-12-18
---

A website's **SFTP** tab lets people upload and download its files with an SFTP program (FileZilla, WinSCP, Cyberduck, VS Code's SFTP extensions, or `sftp` on the command line).

Comes with the release after v0.9.52.

## Quick start

1. Open **Websites**, open the website and choose the **SFTP** tab.
2. Press **Turn on SFTP**.
3. Under **Keys**, enter the person's name and paste their **public** key (the contents of their `.pub` file). To give the same person the owner's other websites too, tick them under **Also add this key to**. Press **Add key**.
4. Give that person the **Host**, **Port** and **User** shown under **Connect**, or the command line shown there.

## Who can turn it on

- An administrator, for any website.
- A website's owner, when their plan has **SFTP access** (see [Plans](/users/plans/#features)). Turning that switch off later turns SFTP off for the owner's websites within a few minutes.

A website being created, a failed one, a suspended one or one in Recently deleted cannot have SFTP turned on.

## Connecting

The tab shows the host, port, user name and the folder a login starts in. The user is the website's own Linux user; the login starts in the website's folder, and its public files are in `public_html`.

```
sftp -P <port> <user>@<host>
```

(`-P` only when the port is not 22.) The tab shows the port SSH listens on. On a server behind a NAT (some low-cost VPS offers), the outside port is another one, forwarded by the provider: use that one.

![FileZilla connected over SFTP as a website's user: the remote side shows the website's folder with logs, public_html and tmp, the public_html listing open, and the transfer list showing an upload and two downloads that succeeded](/static/sftp_filezilla.jpg)

## One login per website

Each website has its own SFTP login (its own user name), even websites of the same owner: a key added to one website reaches only that website.

To use one key on several websites, tick them under **Also add this key to** when you add it. The list shows the same owner's other websites; one marked **(turns SFTP on)** gets SFTP turned on with the key. The page names each website the key was added to, and any it could not be added to, with the reason. In FileZilla, make one site entry per website.

## Keys first, one per person

Add one public key for each person, with their name. When someone no longer needs access, delete their key: the others keep working. Deleting a key ends the open sessions that logged in with it (every open session of the website, when the server's log cannot tell which ones used it).

- Ed25519, ECDSA and RSA keys (2048 bits or more) are accepted; DSA keys are not.
- A key is pasted as one line, without options.
- Up to 10 keys per website.
- The tab shows when each key last logged in, and from where (the last 30 days).

## A password, as a last resort

For a program that cannot use keys, **Create a password** makes a strong password and shows it **once**: KiwiPanel keeps no copy. Save it in a password manager, then press **I've saved it**. Remove it once everyone has a key: **Remove the password** ends the sessions that logged in with it.

## What a login can and cannot do

- It can upload, download, rename, delete and change the mode of files in the website's own folder.
- New files get the mode your SFTP program sends. On AlmaLinux and Rocky Linux every new file is made `644` whatever is sent. On Ubuntu and Debian, a file that is private on your computer (`600`) arrives `600`, and the web server answers 403 for it until you change it to `644` in your SFTP program.
- It cannot see other websites, of the same owner or another, or anything else on the server.
- It has **no shell** and **no tunnels** (port forwarding), and **rsync and git over SSH do not work**: SFTP only.
- File actions are **not logged**; logins are, with the key that was used.
- An uploaded `.htaccess` takes effect as if it were saved in the [file manager](/features/filemanager/).
- Uploads count toward the owner's [disk limit](/users/disk-limits/).

## Suspended websites

While a website is suspended, or waits in [Recently deleted](/website/recently-deleted/), no SFTP login works and open sessions are ended. Its keys and password are kept, and work again when it is resumed or restored. The same happens while the website's owner is suspended.

## Turning it off

**Turn off SFTP** removes every key and the password, and ends open sessions. Turning it on again starts with no key.

## What a backup or a move does not carry

Keys and the password are kept outside the website's backup. A restored, imported or moved website has SFTP off: turn it on again and add the keys.

## For administrators

- Website and client users have **no SSH login** of any kind from this release on: a key placed by hand in a website user's `~/.ssh` no longer works, git deploy keys included. Use the SFTP tab instead.
- The settings live in KiwiPanel's own sshd drop-in, `/etc/ssh/sshd_config.d/11-kiwipanel-websites.conf`, rewritten by the agent; the keys are in `/etc/ssh/kiwipanel-sftp/`. Do not edit either by hand.
- sshd's own `AllowUsers` and `AllowGroups` still apply: if they leave a website's user out, the tab says so. KiwiPanel never edits them.
- A client's folder becomes owned by root (`root:client_N 0751`) the first time one of its websites gets SFTP, which sshd's chroot needs. New clients get it from creation. Both forms are valid.
- Root's own SSH login is managed on [SSH Keys and SSH Settings](/features/ssh/).

## Who can do this

| Who | SFTP tab |
|---|---|
| Administrators | Every website. |
| Website owners | Their own websites, when their plan has **SFTP access**. Otherwise the tab is read-only. |
| Demo accounts | See the tab, change nothing. |
