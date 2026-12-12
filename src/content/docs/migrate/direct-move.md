---
title: "Direct Move"
description: "Move a whole KiwiPanel server to a new one over SSH, with no storage account in between."
lastUpdated: 2026-12-12
---

A direct move brings a KiwiPanel server to a new one with no S3 bucket or other place in between. The old server opens an SFTP account for the new server's key alone, which can only read the copies, and the new server reads the encrypted copies from it over SSH. Both servers must be running.

It uses the same two pages as any move: [Move this server away](/migrate/move-server-away/) on the old server, and [Move a server here](/migrate/move-server-here/) on the new one. This page covers what is different.

## What you need

- KiwiPanel on both servers. The new server runs the old one's version or newer.
- **The old server's backup key file**, on your computer, never on the old server. The connection lets the new server read the copies; only the key file opens them.
- **The rescue token** of the old server. Opening the account lets another server log in to it, so Start asks for the token. Lost it? Run `kiwipanel rescue-token rotate` as root to make a new one. See [Rescue Token](/features/rescue-token/).
- The new server can reach the old server's SSH port. Check the old server's firewall, its fail2ban, and any firewall at the provider.
- The old server's sshd has an Ed25519 host key and reads a drop-in folder (`Include /etc/ssh/sshd_config.d/*.conf`), as every supported distribution does by default.

## Quick start

1. **On the new server**: open **Migrate › Move a server here**, choose **A KiwiPanel server, directly (no storage needed)** and press **Copy** beside this server's key (one `ssh-ed25519` line, not a secret).
2. **On the old server**: open **Migrate › Move this server away**, choose **Directly to the new server (no storage needed)**, answer **Do you have this server's backup key file?**, and press **Review the websites**.
3. Paste the new server's key under **The new server's key**. Check **This server's address** and the SSH port: they are a guess; change them when the new server reaches the old one another way (behind NAT, or a server with several addresses).
4. Type `MOVE`, press **Start**, and give the rescue token when asked.
5. When the copies are ready, the old server shows **Ready for the new server** with a connection code (`kiwimove://…`). Copy it. It holds no secret.
6. **On the new server**: paste the connection code and press **Check the code**. It connects and checks it reaches the old server, by the old server's SSH host key the code names.
7. Choose the old server's backup key file, press **Review the move**, type `MOVE` and **Start**.
8. Finish as for any move: switch if the websites were kept online, point DNS, then **End the move** on the old server.

## How the copies travel

By default each website's copy is sent in pieces while the new server reads it, so the old server needs room for its backups plus about 256 MB, not for a second copy of each.

- **A lost connection** is tried again for 30 minutes, and the copy goes on from the piece it reached. Longer, the move waits for the network: the new server's page says so and asks for the key again.
- **A restart of the old server, or of its KiwiPanel agent**, starts the copy being sent again from its first byte.
- **A copy that fails twice** in pieces is sent whole, by itself.
- **The old server running out of room** stops the copy and pauses the move, naming the old server. Free space there, then go on.

The page's choices change this:

| Choice on the old server | When to use it | Room on the old server |
|---|---|---|
| (default) | Most moves | The backups, plus about 256 MB |
| **Send whole copies** | Only when the new server runs an older KiwiPanel | Every website twice |
| **Make each copy when the new server asks** | A server without room even for its backups | Twice the largest website's databases |

With **Make each copy when the new server asks**, no backup is kept on the old server: each website is backed up straight into what the new server reads, when it asks. So there is no backup of one moment: a website that is not WordPress is read while it is sent, and the review gives each size as an estimate. It holds the websites for the whole move, so it goes neither with keeping them online nor with whole copies. A copy that fails is made again; after two failures that website is backed up on the old server and sent whole, which needs room for it twice. The new server must run the same KiwiPanel version or newer.

## What the old server sets up

Start opens an account for the new server, and **End the move** removes it whole:

- the account `kiwimove`, with no password and no shell: SFTP only, locked into `/var/lib/kiwipanel/migrate/outbox`, where the encrypted copies are put. It reads the copies and marks the pieces it took, nothing else;
- its one key, the new server's, in `/etc/ssh/kiwipanel-move/authorized_keys`;
- KiwiPanel's own sshd drop-in, `/etc/ssh/sshd_config.d/10-kiwipanel-move.conf`. sshd's other settings are not changed.

The outbox gets copies only while encryption is on. Pasting another server's key replaces the first and ends its open sessions. KiwiPanel never takes over a `kiwimove` account it did not make: such an account refuses the move.

**End the move** first empties the key, so the new server cannot log in again, then ends its sessions, then removes the drop-in, the account and the outbox. The websites paused for the move come back.

## The 14-day limit

A direct move closes by itself 14 days after Start: the account and the outbox are removed as by **End the move**. The page shows the date.

- **Keep it open 14 more days** moves the date (`prepare-move --extend`).
- A copy being downloaded at the date is never cut: the move stays open while the new server reads, at most 7 days more.

## From the command line

On the new server, as root:

```bash
kiwipanel migrate public-key        # print this server's ssh-ed25519 line
```

On the old server, as root:

```bash
kiwipanel migrate prepare-move --direct --peer-key 'ssh-ed25519 AAAA…'
kiwipanel migrate prepare-move --extend    # keep the open direct move 14 more days
kiwipanel migrate prepare-move --cancel    # end the move: the account and the outbox go
```

`--peer-key` also takes a file, or `-` to read the line from standard input. Other flags with `--direct`: `--host` and `--port` (this server's address and SSH port as the new server reaches them), `--have-key-file` (with `--yes`: you have the backup key file), `--whole-copies`, `--copies-on-request`, and `--online` (keep the websites serving until `--switch`).

Then on the new server, give the connection code instead of a place:

```bash
kiwipanel migrate owners   --line 'kiwimove://…' --key-file - --apply
kiwipanel migrate websites --line 'kiwimove://…' --key-file - --apply
kiwipanel migrate finish   --line 'kiwimove://…'
```

## Who can do this

The root administrator, on both servers. On the old server's page, Start also asks for the rescue token; `kiwipanel migrate prepare-move --direct`, run as root, does not.

## Troubleshooting

| You see | What to do |
|---|---|
| "this server could not reach the old server's SSH at …" | In order: allow the new server's address in the old server's firewall; unban it in the old server's fail2ban; add `kiwimove` to an `AllowUsers` or `AllowGroups` line in its sshd configuration; check the address and port in the connection code (behind NAT, change them on the old server and **Prepare again**); check the move is still open there. |
| The new server is banned by fail2ban | Its failed logins (a wrong code, a key replaced) count like any other: unban its address on the old server (see [Fail2ban](/features/fail2ban/#unban-an-address)), then try again. |
| "an account or group kiwimove exists that KiwiPanel did not make" | Remove or rename that account on the old server, or move through a place. |
| "this server has no Ed25519 SSH host key" | Make one (`ssh-keygen -A`), or move through a place. |
| "sshd's AllowUsers … does not let kiwimove in" (or AllowGroups, DenyUsers, DenyGroups) | Change that line by hand, or move through a place. |
| "… can be written by its group or others" | sshd refuses a login under such a folder. Fix the folder's mode, or move through a place. |
| "includes no drop-in folder" | Add `Include /etc/ssh/sshd_config.d/*.conf` near the top of `/etc/ssh/sshd_config`, before any `Match` block, or move through a place. |
| "find this server's backup key file first" | Find it, or make a new key (**Backups › Off-server copies**) before Start. |
| "not enough disk space on the old server …" | Free space there, or choose **Make each copy when the new server asks**. |
| "the new server's access to this server has ended" at Switch now | The 14 days passed, or the move was ended. Prepare again. |
| The move closed before the new server finished | Prepare again on the old server and give the new connection code; websites already imported are skipped. |

## Related

- [Move this server away](/migrate/move-server-away/)
- [Move a server here](/migrate/move-server-here/)
- [Rescue Token](/features/rescue-token/)
