---
title: "Installation"
description: "Install KiwiPanel on a fresh Linux server, save what the installer prints, and open the panel for the first time."
lastUpdated: 2026-12-12
---

How to install KiwiPanel on a fresh server and open the panel.

## Quick start

1. Take a fresh server with one of the [supported systems](#supported-linux-distributions).
2. Log in as root over SSH and run:

   ```bash
   bash <(curl -fsSL https://raw.githubusercontent.com/kiwipanel/install/main/install)
   ```

3. Save everything it prints at the end: the login address, the password, the rescue token and the backup decryption key.
4. Open `https://YOUR_SERVER_IP:8443/PASSCODE` and sign in (see [First login](/introduction/web/)).

## Supported Linux distributions

- Debian 12, 13
- Ubuntu LTS 22.04, 24.04, 26.04
- Rocky Linux 9, 10
- AlmaLinux 9, 10
- RHEL 9 and compatible derivatives

KiwiPanel needs systemd 249 or newer. AlmaLinux 8, Rocky Linux 8, RHEL 8, Debian 11, CentOS Stream and end-of-life systems are not supported. Windows and macOS are not supported.

## Prerequisites

- A **fresh** server with one of the systems above, 64-bit (amd64 or arm64).
- At least 512 MB of RAM. When the server has no swap, the installer adds a swap file (1 GB on a server with 1 GB of RAM or less). A server that does not allow swap (an LXC or OpenVZ container) needs about 1 GB of RAM. 1 GB is recommended either way.
- A root filesystem of at least 1 GB, formatted ext4 or xfs. In practice, keep a few GB free: on a small server the swap file alone takes 1 GB.
- Port 8443 free, and access to the internet.
- Root access.

The installer checks each of these before it changes anything, and stops with the reason when one is missing.

:::caution[Cloud firewalls]
Some providers (Amazon Lightsail and Oracle Cloud, for example) have a firewall in their own dashboard. Open port 8443 there too, besides 80 and 443.
:::

## Install

On Debian, or any system without `curl`, install it first:

```bash
sudo apt update && sudo apt install curl
```

**Quick install:**

```bash
bash <(curl -fsSL https://raw.githubusercontent.com/kiwipanel/install/main/install)
```

**Review the script before running it:**

```bash
curl -sLO https://raw.githubusercontent.com/kiwipanel/install/main/install
chmod +x install
sudo bash install
```

### Only on a fresh server

The installer is not an updater and never reinstalls. On a server where KiwiPanel is already installed, it stops before it changes anything and says so. To update, run `kiwipanel panel update`, then apply the update from **Updates › KiwiPanel Updates** (see [Updating KiwiPanel](/features/update/)).

If an installation was interrupted (a lost SSH connection, a reboot), run the same command again: it finds the steps already done and resumes.

## What the installer prints

At the end, the installer prints once:

- **Login at**: `https://YOUR_SERVER_IP:8443/PASSCODE`.
- **User** and **Password** of the root administrator.
- **Rescue token**: asked for before root-level changes. See [Rescue Token](/features/rescue-token/).
- **Backup decryption key**: opens this server's encrypted off-server copies. Confirm it on **Backups › Off-server copies** before you add a place: no place copies anything until it is confirmed. See [The Backup Decryption Key](/backups/decryption-key/).

**Save them now.** The password, the rescue token and the backup decryption key are not kept on the server and are never shown again.

### When nothing is printed

The installer prints these only to a terminal, never to its standard output, so they never end up in a log file. When it runs without a terminal (cloud-init, `ssh host 'bash install'`), it makes no rescue token and no backup decryption key, prints none of the secrets, and says where to get each:

| What | How to get it |
|---|---|
| The passcode | `cat /opt/kiwipanel/meta/passcode` |
| A new admin password | `kiwipanel password` |
| The rescue token | `kiwipanel rescue-token rotate` (in a root shell with a terminal) |
| The backup decryption key | **Backups › Off-server copies** makes one |

The installer names `kiwipanel passcode show` for the passcode; today that command prints no passcode, so read the file instead.

The MariaDB passwords are kept in `/etc/kiwipanel/secrets.env`, readable by root only.

## Successful installation

Visit `http://YOUR_SERVER_IP` (plain **http**, not https). You should see the following page:

![An image](/static/running.png)

:::tip[Hide this page from visitors]
Anyone who opens your server's IP address sees this page, and it names KiwiPanel. To show a stock LiteSpeed, Nginx or Apache page instead, run `kiwipanel mask ols`. See [Masking the server's default page](/features/masking/).
:::

## Opening the panel (self-signed certificate)

The installer makes a self-signed certificate for the panel, valid 10 years, issued for the server's IP address and kept in `/opt/kiwipanel/ssl/panel/`. Open:

```
https://YOUR_SERVER_IP:8443/PASSCODE
```

:::caution[A browser warning is expected]
The certificate is self-signed, so the browser warns you. The connection is still encrypted. To get rid of the warning for good, give the panel [its own domain](/introduction/domain/).
:::

![An image](/static/ssl_warning.png)

In Chrome, click **Advanced**, then **Proceed to YOUR_SERVER_IP (unsafe)**:

![An image](/static/ssl_click.png)

In Firefox, click **Advanced…**, then **Accept the Risk and Continue**:

![An image](/static/ssl_warning_firefox.png)

### Which address to use

| Address | What you get |
|---|---|
| `https://YOUR_SERVER_IP:8443/PASSCODE` | The panel's sign-in page. Use this one. |
| `https://YOUR_SERVER_IP:8443` | **404 Not Found**, on purpose: the panel only opens with its passcode. |
| `http://YOUR_SERVER_IP:8443` | *"Client sent an HTTP request to an HTTPS server"*, or a blank page: port 8443 speaks HTTPS only. |
| `http://YOUR_SERVER_IP` | OpenLiteSpeed's default page (above): the web server for your websites, not the panel. |
| `https://YOUR_SERVER_IP` | The same default page, after a certificate warning. |

![An image](/static/https.png)

## What the installer sets up

- **OpenLiteSpeed, MariaDB and PHP** (LiteSpeed's PHP packages), and KiwiPanel's two services, the panel and its root agent.
- **A firewall** (ufw on Debian and Ubuntu, firewalld on the Red Hat family). With ufw it first removes every rule the server had. Open: your SSH port, 80, 443 and 8443. Closed: 7080 (OpenLiteSpeed's WebAdmin console) and 8088. See [Firewall](/features/firewall/).
- **Fail2ban**, with a jail that protects SSH. See [Fail2ban](/features/fail2ban/).
- **SELinux set to Permissive** on the Red Hat family, now and after a reboot, because KiwiPanel has no SELinux policy. Denials are still logged. A server where SELinux is disabled is left as it is.
- **Automatic restarts** of OpenLiteSpeed and MariaDB after a crash.

:::caution[Keep port 80 open]
Let's Encrypt checks domains over port 80, for your websites' certificates and for the panel's own domain, at issuance and at every renewal.
:::

<details>
<summary>Check an installation without changing it</summary>

`sudo bash install --verify-only` checks each installation step on this server and reports what it finds. It downloads nothing, writes no log and starts or stops nothing. It works on a fresh, an interrupted or an installed server.

</details>

## Who can do this

Only root on the server can install KiwiPanel.

## Troubleshooting

| What you see | What to do |
|---|---|
| "KiwiPanel is already installed on this VPS" | The installer never reinstalls. Update with `kiwipanel panel update` and **Updates › KiwiPanel Updates**. |
| "Found interrupted installation … Resuming" | Nothing to do: it goes on from the last finished step. |
| "Port 8443 is already in use" | Another program listens on 8443. Stop it, or use a fresh server. |
| "systemd … is too old" | The system is too old (for example the version 8 of the Red Hat family). Use a supported system. |
| "KiwiPanel requires '/' to be ext4 or xfs" | Use a server whose root filesystem is ext4 or xfs. |
| "No swap: …" then a stop | The server does not allow a swap file and has less than about 1 GB of RAM. Ask your provider for swap or more RAM, then run the installer again. |
| "No internet connection" | The server cannot reach the internet. Check its network and DNS. |
| The page at port 8443 does not load | Open port 8443 in your provider's firewall too. |
| No password or keys were printed | The installer ran without a terminal: see [When nothing is printed](#when-nothing-is-printed). |
| Anything else | Read the log: `cat /opt/kiwipanel/logs/install.log`. |

## Next steps

- [First login](/introduction/web/)
- [Give the panel its own domain](/introduction/domain/): a trusted certificate, no browser warning, no port number.
- [Create your first website](/website/create/).
- [Mask the server's default page](/features/masking/), so the bare IP address no longer shows KiwiPanel's page.
