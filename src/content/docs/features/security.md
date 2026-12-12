---
title: "Security Checks"
description: "The security checks in the health scan and kiwipanel check, what each failure means, and where in the panel to fix it."
lastUpdated: 2026-12-12
---

The [health scan](/features/health/) includes a group of security checks. They run with every scan, in **System › Health Scan** and with `kiwipanel check` as root. This page says what they look at and where to fix what they find.

The checks only read; they change nothing.

## What they check

**Access to the server**

- `security:ssh_root_login`: root can log in over SSH with a password. Passes when root login is off or allowed with a key only.
- `security:ssh_password_auth`: SSH accepts passwords.
- `security:ssh_port`: SSH listens on the default port 22.
- `security:uid0_users`: an account other than `root` has user ID 0, that is, root's powers.
- `security:passwordless_sudo`: root's sudo rules contain `NOPASSWD` (commands without a password).
- `security:interactive_shells`: how many accounts can log in to a shell. Shown for your information; it never fails.

**Network**

- `security:firewall`: a firewall is running (firewalld, ufw, nftables or iptables rules).
- `firewall:ufw`, `firewall:nftables`, `firewall:iptables`: each tool that is installed but has no rules active.
- `security:intrusion_prevention`: fail2ban or CrowdSec is running.

**Updates**

- `security:pending_updates`: system packages wait to be updated. Packages KiwiPanel holds back on purpose (PHP and MariaDB) are not counted.
- `security:unattended_upgrades`: automatic security updates are set up (Debian and Ubuntu only).
- `security:reboot_required`: an update needs a reboot (Debian and Ubuntu).

**Files**

- `security:world_writable_dirs`: folders anyone can write to, in `/opt`, `/home`, `/var/www`, `/etc` and `/root`.
- `security:suid_files`: programs that run with their owner's rights (setuid) in `/opt`, `/home`, `/usr/local` and `/root`, other than the usual ones (`sudo`, `passwd`, `su`, `mount`).
- `security:privilege_boundary`: KiwiPanel's own protection. The panel runs as an ordinary user and only the agent runs as root; this check makes sure the panel cannot change the programs root runs or read the updates root installs.

Other checks of the scan matter for security too: the panel's certificate, KiwiPanel's folder permissions, OpenLiteSpeed's WebAdmin port listening on 127.0.0.1 only, and PHP or MariaDB versions past their end of life. See [What it checks](/features/health/#what-it-checks).

## Fix what they find

| Failure | Where to fix it |
|---|---|
| SSH port, password login, root login | **Security › SSH Settings**, after your SSH key works. See [SSH Keys and SSH Settings](/features/ssh/) |
| No firewall | **Security › Firewall**. See [Firewall](/features/firewall/) |
| No intrusion prevention | **Security › Fail2ban**. See [Fail2ban Management](/features/fail2ban/) |
| Pending updates, reboot required | **Updates › System**, then reboot at a quiet time |
| Another account with user ID 0, passwordless sudo, unexpected setuid files | Find out who made them. On a server you did not set up this way, treat it as a sign of a break-in |
| World-writable folders | The details name how many. List them with `find /opt /home /var/www /etc /root -xdev -type d -perm -0002` and remove the write bit for others where it is not needed |
| Privilege boundary | See [Troubleshooting](/features/health/#troubleshooting) on the health page |

Several of these are choices rather than faults: SSH on port 22 or with passwords works, it is only easier to attack. Change them when you are ready; the scan will keep naming them until you do.

## Related tools

- **Security › Audit Log** shows logins, sudo and SSH events from the system journal. See [Security Audit Log](/features/audit/).
- `kiwipanel harden kernel check` compares a few kernel security settings (SYN cookies, IP forwarding, reverse-path filtering, address-space randomisation) with KiwiPanel's baseline. See [Kernel Hardening with KiwiPanel](/advanced/harden/).
- Changes to root's SSH access and the firewall's switch need the [rescue token](/features/rescue-token/).

## Who can do this

Every administrator can run the scan in the panel. `kiwipanel check` and `kiwipanel harden` need root. The SSH settings and the firewall's switch are for the root administrator; firewall rules and fail2ban for every administrator.

## Troubleshooting

| Problem | What to do |
|---|---|
| A check says "cannot read sshd config" or "cannot inspect sudo rules" and passes | The panel's scan cannot read that as its own user. Run `kiwipanel check` as root for the real result |
| The panel says the firewall is off, but it is on | Run `kiwipanel check` as root: it reads the firewall's rules directly |
| `security:ssh_port` still fails after changing the port | Make sure the change was confirmed on **Security › SSH Settings**, then press **Re-scan** |
