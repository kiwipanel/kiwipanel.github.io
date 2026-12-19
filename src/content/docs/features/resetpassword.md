---
title: "Reset Admin Password"
description: "Give the root administrator a new password from the server's command line, or create an administrator when none is left."
lastUpdated: 2026-12-19
---

`kiwipanel password` gives the panel's root administrator a new password when nobody can sign in any more. It runs on the server, as root.

## Quick start

In a root shell on the server (SSH, or your provider's console):

```bash
kiwipanel password
```

Answer `yes`. The command says "Password reset successfully!" and prints the username and a new password once:

```text
   Username: kp_8c04f87d
   Password: <16 characters>
```

Sign in with them at the panel's usual address. If you lost that address too, see [the passcode](#the-passcode-is-something-else).

## What it does

- It picks **one** account: the administrator with the highest level, which is the root administrator. When two share that level, the oldest one. Every other account keeps its password.
- It gives that account a new random password of 16 characters (letters, digits and `!@#$%^&*`), stores only its bcrypt hash, and prints it once. You cannot choose the password; change it afterwards under **My Profile**, tab **Change Password** (see [My Profile](/users/users/#my-profile)).
- Every session of that account ends: a browser still signed in as it is signed out at its next request.
- Two-factor sign-in stays as it is. When the account has it on, the command says so: the new password then still needs a code from the app. If the phone and the recovery codes are lost too, run `kiwipanel 2fa reset <username>` (release after v0.9.53; see [Two-factor sign-in](/users/two-factor/#the-root-administrator)).
- It does not re-enable a suspended account. If the account it picks is suspended, the new password alone does not let you in.

Anything starting with `y` counts as yes, anything starting with `n` as no.

### When no administrator is left

If the database holds no administrator at all, the command creates one, says "Admin user created successfully!", and prints its name and password. The name is `kp_` followed by 8 characters, such as `kp_8c04f87d`. It is a root administrator, on the Admin plan.

## The passcode is something else

The password is the second thing you need to sign in. The first is the panel's address, which ends with a **passcode** (`https://<IP>:8443/<passcode>`). Without it the panel answers 404. `kiwipanel password` does not change or show it.

To read the passcode, as root:

```bash
cat /opt/kiwipanel/meta/passcode
```

`kiwipanel passcode show` prints no passcode today, and `kiwipanel passcode rotate` makes a new one at once, without asking. See [First login](/introduction/web/#the-passcode) and [the kiwipanel command](/reference/cli/#getting-in).

## Other accounts

- **An administrator or website owner who forgot their password:** an administrator sets a new one on **Users › Users List**, with **Edit User** (see [Edit a user](/users/users/#edit-a-user)). There is no self-service reset: the sign-in page's **I forgot password** link only points to this command.
- **Another administrator's password:** only the root administrator may change it.
- **You know your password and want another:** **My Profile**, tab **Change Password**.

## Who can do this

Root on the server. The command refuses to run as any other user. Nobody can run it from the panel.

## Troubleshooting

| Problem | What to do |
|---|---|
| "this command must be run as root" | Log in as root (`su -`), or run it with `sudo`. |
| `sudo: kiwipanel: command not found` | `sudo` does not search `/usr/local/bin` on this server. Run `sudo /usr/local/bin/kiwipanel password`, or log in as root. |
| "failed to connect to database" | The panel's database `/opt/kiwipanel/data/kiwipanel.db` is missing or cannot be opened. Check that the installation finished and that the panel starts: `kiwipanel status`. |
| "failed to create admin user" | The database could not take the new account, for example because it is damaged. Check it with `sqlite3 /opt/kiwipanel/data/kiwipanel.db "PRAGMA integrity_check;"`, and see [Restore KiwiPanel](/features/backup-restore/#restore-kiwipanel). |
| The new password is refused at sign-in | The account may be suspended, or sign-in from your address may be blocked for 15 minutes after 5 wrong passwords. Wait, then try again. |
| The panel answers 404 | The address lacks the passcode. See [The passcode is something else](#the-passcode-is-something-else). |
