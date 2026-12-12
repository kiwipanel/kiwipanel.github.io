---
title: "Fail2ban Management"
description: "See which addresses fail2ban has banned, unban one, and tune each jail in Security › Fail2ban."
lastUpdated: 2026-12-12
---

Fail2ban watches the logs for repeated failed logins and bans the address they come from for a while. **Security › Fail2ban** shows what it is doing, lets you unban an address, and changes each jail's limits.

## What the installer set up

KiwiPanel installs fail2ban and turns on one jail, `sshd`, which protects SSH. It is written to `/etc/fail2ban/jail.d/kiwipanel.local`:

- **Max Retry** 5 failed logins
- **Find Time** 600 seconds (10 minutes)
- **Ban Time** 3600 seconds (1 hour)
- the ports SSH listened on during the install
- failed logins read from the system journal

An address that fails to log in 5 times within 10 minutes is banned from those ports for an hour. No other jail is added.

## The page

The top shows fail2ban's **Status**, **Version**, **Active Jails** and **Total Banned**.

Each jail has a card with four counts:

- **Currently Failed**: failed logins still inside the find time.
- **Total Failed**: failed logins since fail2ban last started.
- **Currently Banned**: addresses banned now.
- **Total Banned**: bans since fail2ban last started.

Below is the list of **Banned IPs**, each with its jail.

If fail2ban is missing or stopped, the page says so and gives the command to install it (`apt install fail2ban` or `dnf install fail2ban`) or start it (`systemctl start fail2ban`).

## Unban an address

Press **Unban** next to the address and confirm. It is removed from that jail's list at once. Unban only addresses you trust: an attacker that is unbanned starts again.

## Change a jail

Press **Configure** on a jail:

- **Enabled**: turns the jail on or off.
- **Max Retry**: failed logins before a ban, 1 to 100.
- **Ban Time**: how long a ban lasts, such as `10m`, `1h`, `1d`, or `-1` for ever.
- **Find Time**: the window in which the failed logins are counted, such as `10m` or `1h`.

**Save Changes** writes the values to `/etc/fail2ban/jail.d/kiwipanel.local` and reloads fail2ban. The file is rewritten as a whole, so comments you add there are lost.

For SSH, a low Max Retry (3 to 5) and a long Ban Time (hours) are usual. A longer Find Time also catches slow attacks.

## Never ban your own address

The page cannot whitelist an address. Do it by hand in a root shell. Put this in `/etc/fail2ban/jail.local` (not in `kiwipanel.local`), with your own addresses:

```ini
[DEFAULT]
ignoreip = 127.0.0.1/8 ::1 203.0.113.10
```

Then run `fail2ban-client reload`.

## After you move SSH to another port

The `sshd` jail keeps the ports SSH had during the install. After you change the port on **Security › SSH Settings**, change the `port` line in `/etc/fail2ban/jail.d/kiwipanel.local` to the new port and run `fail2ban-client reload`, or bans will not block the new port.

## Fail2ban and the Audit Log

**Security › Audit Log** shows the SSH logins and failures that fail2ban counts. When an address is banned, look it up there to see its attempts. See [Security Audit Log](/features/audit/).

## Who can do this

Every administrator can unban addresses and change jails. Demo accounts can only look.

## Troubleshooting

| What you see | What to do |
|---|---|
| "Fail2ban is not installed" | Install it with `apt install fail2ban` or `dnf install fail2ban`, then reload the page. |
| "Fail2ban is not running" | `systemctl start fail2ban`. If it stops again, `fail2ban-client -t` shows what is wrong with the configuration. |
| You banned yourself | Unban your address from another address or the provider's console (`fail2ban-client set sshd unbanip <address>`), then add it to `ignoreip`. |
| "maxretry must be between 1 and 100" | Use a number in that range. |
| "invalid bantime format" or "invalid findtime format" | Use a number with an optional `s`, `m`, `h`, `d` or `w`, such as `30m`, or `-1` for a ban that never ends. |
