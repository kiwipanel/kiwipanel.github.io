---
title: "Server Settings"
description: "Hostname, timezone, locale, the panel's own address, NTP, DNS, swap, the journal and reboots, in Settings › Server."
lastUpdated: 2026-12-12
tableOfContents:
  minHeadingLevel: 2
  maxHeadingLevel: 3
---

**Settings › Server** changes the operating system itself: the server's name and clock, how it finds other servers, its memory, and when it restarts. It has four tabs: **Identity**, **Network**, **Resources** and **Maintenance**. The **Reboot** button at the top is on every tab.

Each change is made by KiwiPanel's agent, as root, as soon as you press **Save** (or **Update**, **Apply**). There is no 30-second undo on this page; that safety net is only on **Security › Firewall**, **Security › SSH Settings** and **Settings › Performance**.

## Identity

### Hostname

The server's own name, for example `web01.example.com`. Letters, digits, hyphens and dots, at most 253 characters.

Saving runs `hostnamectl set-hostname` and puts the name on the `127.0.1.1` line of `/etc/hosts`. Check it with `hostnamectl`.

The hostname is not a website and not the panel's address: it changes no certificate and no DNS record.

### Timezone

Pick a zone from the list. Below it, a clock shows the time in the zone you picked, before you save.

Always change the timezone here, not with `timedatectl` alone. Saving here also:

- sets `date.timezone` for every PHP version KiwiPanel manages;
- removes any old per-website `date.timezone` line, so every site follows the server;
- reloads OpenLiteSpeed and restarts the PHP processes, so PHP uses the new zone at once.

A PHP request running at that moment is cut off, so pick a quiet time.

To check what PHP sees, put this in a website for a moment and open it:

```php
<?php echo date_default_timezone_get(), ' ', date('Y-m-d H:i:s P');
```

If PHP still shows the old zone, save the timezone again: it is safe to repeat.

### System Locale

The default `LANG` for new shells and services, for example `en_US.UTF-8`. The list shows the locales installed on the server. Programs already running keep their locale until they restart.

### Panel address

Gives the panel its own hostname, `https://<hostname>/<passcode>`, with a Let's Encrypt certificate that renews by itself. `https://<server IP>:8443/<passcode>` keeps working whatever happens to the hostname.

1. Point the hostname's DNS at this server. It must not be a website on this server. Cloudflare's proxy works too.
2. Type the hostname and press **Check DNS**. The check is a hint: it never blocks you.
3. Press **Set address** and confirm. Getting the certificate takes up to two minutes. If Let's Encrypt refuses, nothing is changed.

The card then shows the address, the certificate's issuer, its expiry and the last renewal. To use another hostname, press **Remove address** and set the new one.

Only the root administrator can set or remove the address. Other administrators see the card. [The Panel at Your Own Domain](/introduction/domain/) covers DNS, port 80, renewals and what to do when it fails.

## Network

### NTP Time Sync

The card shows the time service in use (`chrony` or `systemd-timesyncd`), **Synchronized** or **Not Synchronized**, the NTP server, the drift and whether time sync is active.

To change the server, type a hostname or IP address under **Change NTP Server** and press **Update**. The setting is replaced by your one server:

- with chrony, every `server` and `pool` line in `chrony.conf` becomes one line with your server;
- with systemd-timesyncd, `/etc/systemd/timesyncd.conf` is rewritten with only your server.

The service is then restarted.

The firewall KiwiPanel installs does not block NTP: ufw allows all outgoing traffic, and firewalld does not filter it. If the badge stays **Not Synchronized**, check the server's name resolves (see DNS below), and that your provider's network lets UDP port 123 out. `timedatectl timesync-status` or `chronyc sources` shows what the service sees.

### DNS Resolver

The nameservers the server uses to look up names. The card shows the current ones and which preset they match.

1. Press a preset (Cloudflare, Google, Quad9) or **Custom**, and fill in a primary and an optional secondary IPv4 address.
2. Press **Test resolution**. It asks those addresses for a few well-known names and shows each answer and its time. Nothing is changed yet.
3. Press **Apply DNS Settings**.

When `systemd-resolved` runs (Ubuntu), KiwiPanel sets the nameservers on the running resolver with `resolvectl`. Otherwise it writes `/etc/resolv.conf`, keeping its `search` line, after copying the old file to `/etc/resolv.conf.kiwipanel.bak`.

KiwiPanel does not change your network configuration (netplan, NetworkManager, DHCP). After a reboot or a DHCP renewal they may put the provider's nameservers back. Check the card after the next reboot.

:::caution
A wrong nameserver breaks package updates, certificate renewals and anything else that looks up a name. Always test first. There is no automatic undo: if names stop resolving, apply working nameservers again, or copy `/etc/resolv.conf.kiwipanel.bak` back in a root shell.
:::

## Resources

### Swap Memory

Without swap, the kernel kills a process (often MariaDB or PHP) when memory runs out. The card warns when there is none.

- **Create Swap**: choose 512 MB to 8 GB. KiwiPanel writes `/swapfile`, turns it on and adds it to `/etc/fstab`, so it survives a reboot.
- **Swappiness**: from 0 (prefer RAM) to 100 (swap more readily). **Apply** sets it now and keeps it across reboots in `/etc/sysctl.d/99-kiwipanel-swap.conf`.
- **Disable Swap**: turns `/swapfile` off, deletes it and removes it from `/etc/fstab`. Processes may be killed if memory then runs out.

Only `/swapfile` is managed. A swap partition, or a swap file with another name, is shown but not changed. Make sure the disk has room for the size you pick: the page does not check.

### Recent OOM Kills

The processes the kernel killed because memory ran out in the last 7 days: time, process, PID and memory use. Many kills mean the server needs more swap or more RAM.

### Journal

The system journal (`journald`) holds the logs of every service, and the history of **Security › Audit Log**. The card shows its size on disk and whether it is kept across reboots (**Persistent**).

- **Max journal disk usage**: 50 to 10000 MB. Saved as `SystemMaxUse` in `/etc/systemd/journald.conf.d/99-kiwipanel-retention.conf`; journald then deletes the oldest entries to stay under it.
- **Vacuum now**: deletes old entries at once until the journal is the size you give (10 to 10000 MB). They are gone for good.

## Maintenance

### Server uptime and reboots

- **Reboot** (top of the page) or **Reboot Server Now** asks you to confirm, then restarts the server **about a minute later**. Within that minute, `shutdown -c` in a root shell cancels it. Expect the panel and every website to be away for one or two minutes.
- **Schedule Reboot**: pick a date and time at least 5 minutes ahead, in your browser's time. The page then shows the time and a countdown, with **Cancel Reboot**. Scheduling another time replaces the first. In a root shell, `systemctl list-timers kiwipanel-reboot.timer` shows it.

### System updates

Operating system packages are updated on **Updates › System Updates** (see [System updates](/updates/system/)). **Check for updates** lists pending and security updates; **Apply all updates** or **Security only** installs them. PHP and OpenLiteSpeed are left alone there: they have their own pages, [PHP updates](/features/update-php/) and [OpenLiteSpeed updates](/features/update-ols/).

On Debian and Ubuntu, **Security only** currently installs every pending update, not only security ones. On AlmaLinux and Rocky Linux, a package whose newest build cannot be installed stays at its version and is listed under **Not updated**.

## Who can do this

- Every administrator can use every card on this page, except the panel address.
- Only the root administrator can set or remove the **Panel address**.
- Demo accounts can look but not change anything.

## Troubleshooting

| What you see | What to do |
|---|---|
| PHP still shows the old timezone | Save the timezone again on the **Identity** tab. As a stopgap in one script: `date_default_timezone_set('Europe/Berlin');` |
| Hostname refused | Use only letters, digits, hyphens and dots, no label starting or ending with a hyphen, at most 253 characters. |
| NTP stays **Not Synchronized** | Check the NTP server's name resolves and that your provider lets UDP port 123 out. |
| Nameservers went back after a reboot | Your network configuration (netplan, NetworkManager or DHCP) sets them. Change them there, or with your provider. |
| "swap file already exists" | A `/swapfile` is there already, perhaps from an earlier attempt. If `swapon --show` does not list it, delete it in a root shell (`rm /swapfile`) and create the swap again. |
| Creating swap fails | Pick a smaller size, and check the disk's free space with `df -h /`. |
| The page is down after **Reboot** | Wait two minutes, then reload. If the server does not come back, use your provider's console. |
