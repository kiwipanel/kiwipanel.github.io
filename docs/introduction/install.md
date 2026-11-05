---
title: Installation
description: Install KiwiPanel on a fresh Linux server, open the panel for the first time, and give it its own domain with a trusted certificate.
---

# Installation

## Supported Linux distributions

KiwiPanel supports the non-EOL Linux distributions that OpenLiteSpeed officially supports:

- Debian 12, 13
- Ubuntu LTS 22.04, 24.04
- Rocky Linux 9, 10
- AlmaLinux 9, 10
- RHEL 9 and compatible derivatives

CentOS Stream, AlmaLinux 8, Rocky Linux 8 and EOL distributions are not supported. Windows and macOS are not supported.

## Prerequisites

- A fresh VPS with one of the distributions above
- At least 512 MB of RAM
- At least 1 GB of free disk space
- Root access

## Install

On Debian, or any distribution without `curl`, install it first:

```bash
sudo apt update && sudo apt install curl
```

**Quick install (advanced users):**

```bash
bash <(curl -fsSL https://raw.githubusercontent.com/kiwipanel/install/main/install)
```

**Recommended (review the script before running it):**

```bash
curl -sLO https://raw.githubusercontent.com/kiwipanel/install/main/install
chmod +x install
sudo bash install
```

When it finishes, the installer prints the panel's address with your **passcode**, the administrator's username and password, and a rescue token. **Save them now**: the password and the rescue token are shown only once.

## Successful installation

Visit `http://YOUR_SERVER_IP` (plain **http**, not https). You should see the following page:

![An image](/static/running.png)

::: tip Hide this page from visitors
Anyone who opens your server's IP address sees this page, and it names KiwiPanel. To show a stock LiteSpeed, Nginx or Apache page instead, run `kiwipanel mask ols`. See [Masking the server's default page](../features/masking.md).
:::

## Opening the panel (self-signed certificate)

The installer generates a self-signed certificate for the panel:

| | |
|---|---|
| **Port** | `8443` |
| **Certificate** | `/opt/kiwipanel/ssl/panel/` |
| **Valid for** | 10 years |
| **Issued for** | The server's IP address |

Open:

```
https://YOUR_SERVER_IP:8443/PASSCODE
```

::: warning A browser warning is expected
The certificate is self-signed, so the browser warns you. The connection is still encrypted. Click **Advanced → Continue** to proceed.

To get rid of the warning for good, give the panel [its own domain](./domain.md).
:::

![An image](/static/ssl_warning.png)

In Chrome, click **Proceed to YOUR_SERVER_IP (unsafe)**:

![An image](/static/ssl_click.png)

In Firefox, click **Advanced…**, then **Accept the Risk and Continue**:

![An image](/static/ssl_warning_firefox.png)

### Which address to use

| Address | What you get |
|---|---|
| ✅ `https://YOUR_SERVER_IP:8443/PASSCODE` | The panel's sign-in page. |
| ❌ `https://YOUR_SERVER_IP:8443` | **404 Not Found**, by design: the panel only opens with its passcode. |
| ❌ `http://YOUR_SERVER_IP:8443` | *"Client sent an HTTP request to an HTTPS server"*, or a blank page: port 8443 speaks HTTPS only. |
| `http://YOUR_SERVER_IP` | OpenLiteSpeed's default page (above): the web server for your websites, not the panel. You can [mask it](../features/masking.md). |
| `https://YOUR_SERVER_IP` | The same default page, after a certificate warning. |

![An image](/static/https.png)

::: tip Use your own domain
After installation you can open the panel at `https://panel.example.com/PASSCODE`, with a free Let's Encrypt certificate and no port number. It takes a DNS record and one click. See [The Panel at Your Own Domain](./domain.md). The IP address above keeps working either way.
:::

## Firewall

The installer opens these ports:

| Port | Used for |
|---|---|
| SSH (`22`, or your custom SSH port) | Server administration |
| `80` | Websites over HTTP, and Let's Encrypt's certificate checks |
| `443` | Websites over HTTPS, and the panel at its own domain |
| `8443` | The panel at the IP address |

::: warning Keep port 80 open
Let's Encrypt checks domains over port 80, for your websites' certificates and for the panel's own domain, at issuance and at every renewal.
:::

## Installation log

If the installation runs into problems, read its log:

```bash
cat /opt/kiwipanel/logs/install.log
```

## Next steps

- [Give the panel its own domain](./domain.md): a trusted certificate, no browser warning, no port number.
- [Create your first website](../websites/create-website.md).
- [Mask the server's default page](../features/masking.md), so the bare IP address no longer shows KiwiPanel's page.
