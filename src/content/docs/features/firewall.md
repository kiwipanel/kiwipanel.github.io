---
title: "Firewall"
description: "See and change the server's firewall in Security › Firewall: rules, the on/off switch, the 30-second undo, and what installing KiwiPanel set up."
lastUpdated: 2026-12-12
---

**Security › Firewall** shows and changes the server's own firewall: `ufw` on Debian and Ubuntu, `firewalld` on AlmaLinux, Rocky and RHEL. KiwiPanel adds no firewall of its own, so you can still use `ufw` or `firewall-cmd` by hand, and the page shows what they did.

## Quick start: open a port

1. Open **Security › Firewall** and press **Add Rule**.
2. Fill in the **Port**, the **Protocol** (TCP or UDP), the **Action** (Allow or Deny) and, if you want, a **Source IP Address** (an address or a range such as `203.0.113.0/24`; empty means everyone).
3. Read the preview and apply it.
4. Check the service is reachable, then press **Confirm** within 30 seconds.

## The page

The top shows whether the firewall is on (**Firewall Active** or **Firewall Inactive**), which tool runs it, and its default policy. Below is the list of rules: port, protocol, Allow or Deny, direction and source.

A rule with a lock cannot be deleted from the page (see [Protected ports](#protected-ports)). Any other rule has a delete button.

## Every change is undone after 30 seconds unless you confirm it

Adding a rule, deleting one and turning the firewall on or off all work the same way:

1. The page shows what will change.
2. You apply it, and a 30-second countdown starts.
3. Check you can still reach the server and the panel, then press **Confirm**.

If you do not confirm in time, for example because the change cut you off, KiwiPanel puts the previous state back by itself. While one firewall change waits for confirmation, the next is refused ("a firewall change is already pending").

## Turning the firewall on or off

Only the root administrator can use the switch. Before it shows the change, the page asks for the [rescue token](/features/rescue-token/) if the rescue unlock is not already open, in both directions: the switch decides who can reach the server at all. Confirming or undoing the change never asks for it.

Turning the firewall off leaves every port open to the internet. Prefer adding or deleting rules.

## Protected ports

The page refuses to deny, or to delete the rule of:

- every port SSH listens on, and port 22;
- port 8443, the panel.

This keeps you from locking yourself out of SSH or the panel from the panel. By hand, `ufw` and `firewall-cmd` can still do it.

To move SSH to another port, use **Security › SSH Settings** ([SSH Keys and SSH Settings](/features/ssh/)): it opens the new port in the firewall and closes the old one after you confirm.

## What installing KiwiPanel did

The installer sets up the firewall; this step is not optional.

:::danger[Debian and Ubuntu: your earlier ufw rules were deleted]
The installer runs `ufw --force reset`, which deletes every ufw rule the server had. If you had your own rules, add them again on this page.
:::

On **Debian and Ubuntu**, ufw then denies all incoming and allows all outgoing traffic, with these rules:

- allow every port SSH listened on during the install (22 if none was found);
- allow 80 and 443 (websites) and 8443 (the panel);
- deny 7080 and 8088 (OpenLiteSpeed's admin console and default listener).

On **AlmaLinux, Rocky and RHEL**, firewalld is installed, enabled and started, and `public` becomes the default zone. SSH, `http`, `https` and 8443 are added to it, and 7080 and 8088 are removed if they were open. Your other firewalld rules and zones are kept. firewalld does not filter outgoing traffic.

## Firewalls outside the server

Some providers (Amazon Lightsail, Oracle Cloud, many cloud platforms) have their own firewall or security group in front of the server. A port allowed here can still be blocked there: open it in the provider's dashboard too.

## Who can do this

- **Every administrator**: add and delete rules.
- **Root administrator only**: turn the firewall on or off, with the rescue unlock.
- **Demo accounts**: see the page only.

## Commands

- `ufw status numbered` or `firewall-cmd --list-all`: the rules, as the page reads them.
- `kiwipanel firewall` (as root): prints the ufw rules. It does not read firewalld.

**Recent Activities** does not record firewall changes. The agent's journal notes when each one is confirmed or undone (`journalctl -u kiwipanel-agent | grep ChangeManager`).

## Troubleshooting

| What you see | What to do |
|---|---|
| "cannot block protected port" or "cannot delete protected rule" | That port is SSH's or the panel's: see [Protected ports](#protected-ports). |
| "No firewall found" | Neither ufw nor firewalld is installed. Install the one for your system and reload the page. |
| The switch is greyed out | Only the root administrator can use it. |
| A port is allowed but still unreachable | Check the provider's firewall, and that a program really listens on that port (`ss -tlnp`). |
| "a firewall change is already pending" | Confirm or wait out the change before it (30 seconds at most). |
| A change went back by itself | It was not confirmed within 30 seconds. Apply it again and press **Confirm**. |
