---
title: "Two-factor sign-in"
description: "Ask for a code from an authenticator app after the password, keep recovery codes for a lost phone, and turn it off or reset it."
lastUpdated: 2026-12-19
---

With two-factor sign-in on, signing in to the panel needs your password **and** a six-digit code from an app on your phone. Someone who learns your password still cannot sign in without the phone.

Comes with the release after v0.9.53. That release changes the panel's database: a server on v0.9.53 cannot update to it (the updater refuses before it stops anything). Install it on a fresh server and use **Migrate › Move a server here**.

## Quick start

1. Install an authenticator app on your phone: Google Authenticator, Microsoft Authenticator, Aegis, 2FAS, 1Password, Bitwarden, or the passwords app of iOS and macOS.
2. In the panel, open **My Profile › Two-factor sign-in** and press **Turn on**. If you signed in more than 30 minutes ago, type your password first.
3. Scan the QR code with the app. No camera? Type the key shown beside it into the app, as a time-based key.
4. Type the six-digit code the app shows and press **Turn on**.
5. Save the 10 recovery codes that appear: **Copy** or **Download** them, tick **I've saved them** and press **Done**. They are shown only once.

The app shows the account as "KiwiPanel (your server's name)", so codes for several servers are easy to tell apart.

## Signing in

After your password, the panel asks for the code your app shows. Each code works once, within about 30 seconds either side of the moment it shows.

Lost your phone? Open **Lost your phone? Use a recovery code** on the same page and type one of your recovery codes. Each one works once. After signing in this way, the panel tells you how many are left.

The code page waits 5 minutes. After that, start again from the password.

## Wrong codes

- Five wrong codes lock the account's code step for 15 minutes. The next five lock it for 30 minutes, and so on up to a day. A right code ends it.
- While it is locked, a recovery code still signs in.
- Wrong codes also count towards the address block (5 failures, then 15 minutes) and the panel's fail2ban jail, as wrong passwords do.
- A code that is 1 to 10 minutes old is refused with "That code is N minutes old" and does not count as a wrong code. Your phone's clock is behind, or the server's is ahead. Set the phone to set its time automatically.

## Recovery codes

**My Profile › Two-factor sign-in** shows how many of the 10 are left. Each one signs you in once if you lose your phone.

Make a new set with **Replace my recovery codes** when you are running low (the page warns at 3), when the old ones may have been seen, or if you never saved them. Type your password and a code from the app (or one of the old recovery codes). The old ones stop working at once, and the new ones are shown once.

Keep them somewhere safe and apart from your password: a password manager's note, or printed. The panel cannot show them again: it keeps only a fingerprint of each.

## Turning it off

On **My Profile › Two-factor sign-in**, under **Turn off**, type your password and a code from the app or a recovery code, then confirm. Every other session of your account is signed out; the browser you are using stays signed in.

Two more fields appear only when they are needed:

- **A new password, twice**, when someone else may know your password: your codes were locked by wrong codes, or a right password was stopped by its code in the last day.
- **The rescue token**, for the root administrator only.

## Alerts

These go to the server's alert channels (**Settings › Notifications**):

| Alert | When |
|---|---|
| A right password was stopped by two-factor sign-in | The account's codes were locked by wrong codes, or the right password was typed and the sign-in left at the code step for 10 minutes (unless the same browser or address signed in meanwhile). Critical for an administrator's account. It ends when the password is changed, or 24 hours after. |
| Two-factor codes from a wrong clock | Codes from minutes ago were typed from a browser the account signed in from before, and the sign-in was given up. |
| An administrator's two-factor sign-in was used up or turned off | An administrator signed in with a recovery code, turned it off, or had it reset. |

The account's owner also sees a notice at their next sign-in when someone typed their password correctly.

## Lost phone and lost recovery codes

- **You still have a recovery code:** sign in with it, turn two-factor sign-in off, then turn it on again with the new phone.
- **A client or a regular administrator:** an administrator opens the user on **Users**, presses **Two-factor sign-in**, then types their own password and their own code to turn it off.
- **The root administrator:** see the next section. No other administrator can turn it off from the panel.

When someone else may know the password (codes locked, or a right password stopped in the last day), every reset also sets a new password. The panel shows it once to the administrator; root's command prints it once.

### The root administrator

Which way depends on what you still have.

**You still have your phone** (moving to a new phone, for example):

1. Open **My Profile › Two-factor sign-in**.
2. Under **Turn off**, type your password, a code from the app and the **rescue token**, then confirm.
3. Press **Turn on** again and scan the QR code with the new phone.

**The phone is lost, but you have your recovery codes:**

1. Sign in with your password. On the code page, open **Lost your phone? Use a recovery code** and type one.
2. Open **My Profile › Two-factor sign-in**. Under **Turn off**, type your password, **another** recovery code (each works once) and the rescue token.
3. Turn it on again with the new phone.

**The phone and the recovery codes are lost, or you have no rescue token:** in a root shell on the server (SSH, or your provider's console):

```bash
kiwipanel 2fa status kp_8c04f87d    # optional: shows it is on
kiwipanel 2fa reset kp_8c04f87d     # type the username again to confirm
```

Use your own root administrator's username. It works even with the panel stopped. If someone else may know your password, it also sets a new one and prints it once. Then sign in with your password alone and turn two-factor sign-in on again.

`kiwipanel password` is not the way: it gives a new password but leaves two-factor sign-in on, and says so.

## Root on the server

| Command | What it does |
|---|---|
| `kiwipanel 2fa status [username]` | Who has two-factor sign-in on, recovery codes left, any lock. Never a secret. |
| `kiwipanel 2fa reset <username>` | Turns it off for that account after you type the username again, and signs out its sessions. When someone else may know the password, it also prints a new one; `--keep-password` is refused then. |

Both work with the panel stopped. See [CLI](/reference/cli/).

## Backups and moves

KiwiPanel's own backups hold every account's two-factor secret, sealed with the panel's data key, which is in the same copy. A restore keeps two-factor sign-in working. Keep the copies, and the backup key file of off-server copies, as carefully as the server.

A move or import to another server does not bring two-factor sign-in: turn it on again there.

## Who can do this

| Who | Their own | Another user's |
|---|---|---|
| Root administrator | Turn on, replace codes, turn off (with the rescue token). | Turn off any administrator's or client's. |
| Administrators | Turn on, replace codes, turn off. | Turn off clients' only. |
| Clients | Turn on, replace codes, turn off. | No. |
| Demo accounts | Not available. | No. |
| Root on the server | `kiwipanel 2fa reset` for any account. | |

**Users** shows a **2FA** badge beside each user who has it on. Administrators without it see a reminder once a day, which **Not now** hides for 30 days.

## Troubleshooting

| You see | What to do |
|---|---|
| Every code is refused | Check the time: your phone should set its time automatically. The setup page shows the server's time, and both pages say when its clock is not synchronised. |
| "That code was just used; wait for the next one" | Each code works once. Wait for the app to show the next one. |
| "Too many wrong codes for this account" | Wait until the time shown, or use a recovery code. |
| "This account's two-factor secret cannot be read on this server" | The database was restored without its data key. Root runs `kiwipanel 2fa reset <username>`. |
