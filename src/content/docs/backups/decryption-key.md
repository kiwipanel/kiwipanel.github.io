---
title: "The Backup Decryption Key"
description: "The one key that opens this server's off-server copies: how it is made at install, how to confirm it, keep it, check it, change it, and turn encryption off and on."
lastUpdated: 2026-12-12
---

Every off-server copy is encrypted to the **backup decryption key** before it leaves the server. This page is about that key: confirming it, keeping it, and changing it. Opening a copy with it when the server is gone is on [Recovering Off-Server Copies](/features/restore-off-server/).

The server keeps only the key's public half. It can encrypt new copies, but it cannot open them, and neither can KiwiPanel or your storage provider. Whoever takes the server cannot read the copies at your places either. If you lose the key, the copies made with it can never be opened.

![Three columns. This server keeps only the public half of the key: it can lock copies but not open them, and its own backups are not encrypted. Every copy is locked, then sent to your places, such as S3 storage and Google Drive, which hold only locked copies. You keep the backup key file in a password manager and one printed copy; only it opens the copies. Who can open the copies: you, with the key file; not this server, not KiwiPanel, not your storage provider, not whoever takes the server. If the key file is lost, the copies made with it can never be opened.](/static/decryption_key_where.svg)

## Quick start

1. At the end of the install, the installer prints the key and its last six characters (`Its public key ends …`). Save it in a password manager.
2. Open **Backups › Off-server copies**. The first card is **Confirm your backup decryption key**.
3. Choose a file that holds the key, or paste it, and click **Confirm the key**.
4. Click **Download the backup key file**, keep it in a password manager and print one copy. This is offered once, on this page only.
5. Add a place: see [Off-Server Copies and Places](/backups/offsite-places/).

:::caution
No place copies anything until a key is confirmed. Until then the page shows **Waiting for the backup decryption key**, and with copies turned on the health check fails.
:::

## The key made at install

The installer has the agent make a key and prints it on the terminal only. It is never written to a file or a log, and the server keeps only its public half, marked unconfirmed. It encrypts nothing until you give it back on the page.

If the installer ran without a terminal, it says `Backup decryption key: none yet. Make one on Backups > Off-server copies.` The first card is then **Set up the backup decryption key** (below).

The card names when the key was made and how its public key ends, so you can tell which key it wants.

- **Confirm the key**: give back the key the installer showed. Any administrator can do this.
- Another key is refused, naming both keys' endings: "this is not the backup decryption key made when KiwiPanel was installed". Choose the right file.
- **Lost it? Make a new key**: the root administrator only, with the [rescue token](/features/rescue-token/).
- **This server replaces another one? Use that server's backup decryption key**: the root administrator only, with the rescue token. Use this when this server takes over from one whose copies you still want to open with the same key. The button becomes **Use this key instead**.

## Setting up a key on a server without one

When no key was made at install, the card **Set up the backup decryption key** offers two ways. Any administrator can use either.

- **Make a new key**: the window **Your backup decryption key** opens. It is shown once.
  1. Click **Download the backup key file**.
  2. Choose the file you just downloaded (or **Or paste the key instead**) to show it was saved.
  3. Click **Confirm the key**.
- **A key you already have**: choose its file or paste it. Use this for a reinstalled server or a replacement server, so one key opens the old copies and the new ones.

After **Your backup decryption key is confirmed**, move the file to a password manager, print one copy, and delete the download.

## The backup key file

The file is named `kiwipanel-backup-key-<last 6 characters>.txt`. It holds:

- a header with the public key's ending, the server's name and ID, and when it was made;
- the key in groups, to type from paper;
- the key itself, on one line.

Every line but the key starts with `#`, so the file is also a key file for the standard `age` tool. That is what lets you open a copy without KiwiPanel: see [Recovering Off-Server Copies](/features/restore-off-server/).

Keep it outside this server: in a password manager, and one printed copy. Never leave it on the server or in the same storage account as the copies.

![Backup never needs the key file: a backup is made on the server, locked with the public half before it leaves, then sent to each place and checked. Restore always needs it. If the server is still here: choose the copy on the Restore page, give the key file, which is used once and then dropped, and the copy is brought back and restored. If the server is gone: a new server with KiwiPanel, Migrate, Move a server here or Import a website, give the key file, and the websites come back. Without KiwiPanel, the standard age tool opens a copy with the key file. After a key change, older copies still need the older key file.](/static/decryption_key_flow.svg)

## Check a key file

![The status card on Backups › Off-server copies: Up to date at 2 places, the line Backup decryption key …a1b2c3, set 18 Dec 2026, and the ⋯ menu open with Check my backup decryption key, Change the backup decryption key, Turn encryption off and Turn off](/static/decryption_key_status_menu.png)

To find out whether a file in your password manager is this server's key, open **⋯ › Check my backup decryption key** on the status card. The page answers **Yes: this is this server's backup decryption key.** or **This is NOT this server's backup decryption key.** Nothing is changed.

![The window Check my backup decryption key: choose the key file, or paste the key instead, then click Check](/static/decryption_key_check_dialog.png)

On the server, as root:

```bash
kiwipanel offsite backup-key --check kiwipanel-backup-key-a1b2c3.txt
```

The status card shows the key in use: "Backup decryption key …xxxxxx, set <date>", and how many copies at the places were made with each earlier key.

## Change the key

Change it if the key may have leaked or is lost. Open **⋯ › Change the backup decryption key** and choose the reason: **The key may have leaked** or **I lost the key**.

![The window Change the backup decryption key: the reasons The key may have leaked and I lost the key, a box for the current key file, the link I don't have the current key, and the button Make a new key](/static/decryption_key_change_dialog.png)

- **With the current key**: give it, click **Make a new key**, then download, give back and confirm the new key as at setup. Any administrator can do this.
- **I don't have the current key**: the root administrator only. The page warns that copies made with the old key can then never be opened, and asks for the [rescue token](/features/rescue-token/). On the server, as root, the same is `kiwipanel offsite backup-key --replace`.

After a change:

- New copies use the new key. Copies already at the places stay encrypted to the old key, and the page counts how many each key still opens.
- **Keep the previous key's file** (its name ends in its last six characters) until every copy made with it is gone from the places.
- Click **Copy now**, so a copy made with the new key exists at once.

![A timeline. Before the change, copies are made with the old key ending a1b2c3. When the key is changed, every new copy is made with the new key ending d4e5f6; click Copy now so one exists at once. The copies made before stay at the places, still locked to the old key, until the last one leaves, 30 days later by default. Keep the old key file until then. If the old key may have leaked, it still opens the old copies until they leave. If it was lost, the old copies can never be opened. On the Restore page, a copy made with the old key shows older key a1b2c3 and asks for that file.](/static/decryption_key_change.svg)

On the [Restore page](/backups/restore/), a copy made with an older key carries the badge "older key …xxxxxx" and asks for that key's file.

## Turn encryption off and back on

**⋯ › Turn encryption off** needs the current key. New copies are then readable by whoever holds the storage, and KiwiPanel's own copies (which hold every password of the panel) are no longer copied. Copies already made stay encrypted.

**⋯ › Turn encryption back on** needs the current key too, and uses the same key as before.

The page has no way to turn encryption off without the current key. Root can on the server, with no key: `kiwipanel offsite backup-key --off` and `--on`.

## On the server

Root can do every step from the command line. The key then goes from your terminal straight to the agent and never passes through the panel. Run as root:

```bash
kiwipanel offsite backup-key                 # the encryption state
kiwipanel offsite backup-key --use FILE      # confirm the install key, or use a key you have (- to paste)
kiwipanel offsite backup-key --new           # make the first key
kiwipanel offsite backup-key --replace       # a new key without the current one (it was lost)
kiwipanel offsite backup-key --check FILE    # is this the server's key?
kiwipanel offsite backup-key --off           # turn encryption of new copies off
kiwipanel offsite backup-key --on            # turn it back on, same key
```

`--new` and `--replace` show the key on the screen once and ask for it back. They refuse to run without an interactive terminal. `--new` is refused when a key exists: use `--replace`.

## The page needs HTTPS

The page refuses to send or receive the key over plain HTTP. Open the panel at `https://<this server's IP address>:8443`, or through its [own address](/introduction/domain/) once it is set. Without HTTPS, use the command line.

## Who can do this

- **Administrators**: confirm the key made at install, set up a key when none was made, check a key, change the key with the current key, turn encryption off and on with the current key.
- **The root administrator**: also replace the key made at install, use another server's key, or change the key without the current one, each with the rescue token. As root on the server, every action without a rescue token.
- Demo accounts and website owners cannot.

Each key action is recorded as an event. The key itself is never stored, logged or put in an event.

## Troubleshooting

| You see | What to do |
|---|---|
| "this is not the backup decryption key made when KiwiPanel was installed" | Choose the file of the key the installer showed (compare the endings). To use the other key, the root administrator uses **This server replaces another one?**. |
| **Lost it? Make a new key** is missing | Only the root administrator sees it. |
| "only handled over an encrypted connection" | Open the panel over HTTPS, as the message says, or use the command line. |
| The rescue token is asked | Replacing the install key and changing a key without the current one need it. See [Rescue token](/features/rescue-token/). |
| "run this in an interactive terminal" | Run `--new` or `--replace` in an SSH session, not from a script. |
| "a backup decryption key is already set" | Use `--replace` (copies made until now then need the old key), or `--check` to see whether a file is the current key. |
| Restore asks for an older key | The copy was made before a key change. Give that key's file. |

## Related

- [Off-Server Copies and Places](/backups/offsite-places/)
- [Recovering Off-Server Copies](/features/restore-off-server/)
- [Rescue token](/features/rescue-token/)
- [Backups and Restore](/features/backup-restore/)
