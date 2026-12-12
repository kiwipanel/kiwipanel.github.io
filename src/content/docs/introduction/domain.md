---
title: "The Panel at Your Own Domain"
description: "Reach KiwiPanel at https://panel.example.com/ with a trusted certificate instead of the server's IP address and port 8443."
lastUpdated: 2026-12-12
---

Out of the box, KiwiPanel answers at `https://<server IP>:8443/<passcode>` with a self-signed certificate, so the browser warns you every time. Give the panel a hostname and it also answers at:

```
https://panel.example.com/<passcode>
```

with a free Let's Encrypt certificate, no port number and no warning. The certificate renews by itself.

:::tip[The IP address always keeps working]
`https://<server IP>:8443/<passcode>` is never changed by this feature. Whatever happens to the domain, its DNS or its certificate, that address is your way in.
:::

## Before you start

1. **Pick a hostname.** Any name works: `panel.example.com`, `cp.example.com`, or a whole domain like `mypanel.com`. It must **not** be the domain of a website on this server; one name is either a website's or the panel's.
2. **Point its DNS at the server.** An `A` record (and `AAAA` for IPv6) to the server's address. Behind Cloudflare's proxy (orange cloud) works too, with its SSL/TLS mode set to **Full** or **Full (strict)** (see [Behind Cloudflare](#behind-cloudflare)).
3. **Keep port 80 open.** Let's Encrypt checks the name over plain HTTP, now and at every renewal.
4. **Be the root administrator.** Other administrators can see the setting, but only the root administrator can change it.

## Setting it up

1. Open **Settings › Server**, **Identity** tab. The **Panel address** card says **Not set**.
2. Type the hostname and press **Check DNS**:
   - **Green:** the name points at this server.
   - **Amber:** it resolves elsewhere. That is expected behind Cloudflare's proxy. Otherwise, fix the DNS first.
   - The check is a hint, never a block: you can still set the address.
3. Press **Set address** and confirm. Getting the certificate takes up to two minutes. If Let's Encrypt refuses, nothing is changed.
4. The card's badge says **Active**. The card shows the address, the certificate's issuer, its expiry date, when it was last renewed, and a **Plain HTTP** line that should say **Closed.**

Then bookmark `https://<hostname>/<passcode>`. Anyone who signs in at the IP address sees a note on the login page with the new address.

:::note[If setting it fails]
Nothing is changed and the card shows the reason, usually Let's Encrypt's own words: the DNS does not point here, or port 80 is closed. Fix it and press **Set address** again.

Let's Encrypt allows **5 failed attempts per hostname per hour**. KiwiPanel first checks on the server itself that the name is served, so a local problem never uses up an attempt. A DNS problem still does, so check the DNS before retrying several times.
:::

## Things to pay attention to

### The name becomes public

Every Let's Encrypt certificate is published in public certificate transparency logs within minutes, and automated scanners read them. Your hostname will receive visits from strangers.

The passcode and the login still protect the panel exactly as on the IP address, but a name nobody would guess draws fewer visitors. The card suggests one, such as `cp-7f3a.example.com`.

### Plain HTTP never reaches the panel

A plain `http://` request to the hostname is redirected to `https://`. A request that arrives on port 80 but claims to be HTTPS (with an `X-Forwarded-Proto: https` header) is refused with **403 Forbidden**; only Let's Encrypt's check folder is answered on port 80.

The card's **Plain HTTP** line shows whether this was proven:

- **Closed.**: a plain-HTTP request to this name, even one claiming HTTPS, never reaches the panel.
- **Not proven closed.**: the badge says **Plain HTTP open**, and a warning gives the reason. Until it is proven, the panel refuses to show or accept the [backup decryption key](/backups/decryption-key/) at this address: use `https://<server IP>:8443` for that. KiwiPanel's agent puts the rule back 20 seconds after it starts, so restart the agent (`systemctl restart kiwipanel-agent`), or remove the address and set it again.

### Behind Cloudflare

Set Cloudflare's SSL/TLS mode to **Full** or **Full (strict)**. With **Flexible**, Cloudflare reaches the server over plain HTTP while telling it the visitor used HTTPS, which is exactly the request the panel refuses: every page answers **403 Forbidden**.

### Browsers remember HTTPS for the name

Once you open the panel at its hostname, browsers remember to use HTTPS for that name for a year. It covers that exact name only, never the websites under the same domain. If the certificate ever lapses, the browser will not let you past the warning: use `https://<server IP>:8443/<passcode>` until it renews.

### Keep the DNS and port 80 in place

The certificate lasts 90 days and renews automatically when about a third of that is left. Renewal needs the same two things as the first issuance: the name pointing at this server, and port 80 reachable.

If renewal keeps failing:

- the card shows the error and the number of failed tries;
- **Recent Activities** records **panel_certificate_renewal_failed**, then **panel_certificate_expiring** 14 days before expiry;
- the health check `kiwipanel:panel_address_certificate` fails;
- with [Notifications](/settings/notifications/) set up, an alert is sent when about a quarter of the certificate's life is left (comes with the release after v0.9.51).

The current certificate stays in use until it expires, and the IP address is unaffected.

### Changing the hostname

Press **Remove address**, then set the new one. A second name is not accepted while one is set.

### One name, one purpose

- A website cannot use the panel's hostname. The website wizard refuses it: *"The domain … is KiwiPanel's own address on this server"*.
- The panel's hostname cannot be a website's domain. Delete the website first, or choose another name.
- A website cannot forward to the panel. A reverse proxy backend of `127.0.0.1:8443` is refused: *"… is KiwiPanel itself; the panel's own address is set under Settings → Server → Identity, not as a website"*. Use this feature instead of a hand-made proxy website.

### The address depends on OpenLiteSpeed

The domain is served by OpenLiteSpeed, the same web server as your websites. During an OpenLiteSpeed restart it is away for a few seconds; reload the page. If OpenLiteSpeed is down, the domain is down too, and the IP address is how you get in to fix it. If an OpenLiteSpeed update is running while you press **Set address**, the setup may stop with "nothing was changed"; try again when the update ends.

### Testing from your own computer

If you point the hostname at the server in your computer's `hosts` file to bypass Cloudflare, Firefox may warn about a self-signed certificate. With Cloudflare's encrypted client hello, Firefox sends a decoy name that only Cloudflare understands. Remove the `hosts` line (and restart Firefox, which keeps its own DNS cache): ordinary visitors never see this.

## Things you do not have to worry about

| | |
|---|---|
| **Renewing the certificate** | Automatic, every 12 hours when due, run by KiwiPanel's agent, so it renews even while the panel is stopped. |
| **The IP address** | Unchanged: same address, same port, same self-signed certificate. |
| **Everything works through the domain** | Pages, saves, the file manager, uploads of any size (they are sent in small chunks), downloads, website terminals and live progress. |
| **Visitors' real addresses** | The audit log and the login rate limits see each visitor's own address, also behind Cloudflare, and a visitor cannot fake it with a forged header. |
| **Security of the connection to the panel** | OpenLiteSpeed reaches the panel through a private socket that only OpenLiteSpeed can open. Your websites' PHP cannot connect to it. |
| **Configuring OpenLiteSpeed** | Nothing to edit. KiwiPanel writes and checks the configuration, and undoes it if OpenLiteSpeed refuses it. |
| **Websites and plans** | The address is not a website: it is not listed among websites, counts against no plan, and website tools cannot change it. |
| **Backups** | KiwiPanel's own backup includes the address's configuration and certificate. |
| **Removing it** | **Remove address** deletes everything it created. The panel goes back to the IP address only. |

## Who can do this

Only the **root administrator** can set, change or remove the panel's address. Other administrators see the card, with the note "Only the root administrator can change the panel's address."

## Troubleshooting

| What you see | What it means |
|---|---|
| The badge says **Not reachable** | The panel is not listening on its socket, so the address answers with an error. The panel is stopped, or its service file is older than this feature: install the current `kiwipanel.service` and restart the panel. The IP address is unaffected. |
| The badge says **Plain HTTP open** | Plain HTTP is not proven closed: see [Plain HTTP never reaches the panel](#plain-http-never-reaches-the-panel). |
| The badge says **Renewal failing** | The last renewals failed, or the certificate cannot be read. The card shows the error. |
| **403 Forbidden** on every page, behind Cloudflare | Cloudflare's SSL/TLS mode is **Flexible**. Set it to **Full** or **Full (strict)**. |
| The browser refuses the address after the certificate lapsed | Browsers remember HTTPS for the name. Use the IP address until the certificate renews. |
| "… is the domain of a website on this server" | Delete that website, or choose another hostname. |
| "Let's Encrypt refused the certificate: … Nothing was changed" | The DNS does not point here yet, or port 80 is closed. Check, then set again. |
| "OpenLiteSpeed does not serve …'s challenge folder on port 80" | OpenLiteSpeed did not pick up the change in time, often during an OpenLiteSpeed update. Try again in a few minutes. |
| The card shows a renewal error | Check the DNS and port 80; the agent tries again every 12 hours. |
| A browser warns about a self-signed certificate at the domain | You reached the server directly, bypassing Cloudflare: see [Testing from your own computer](#testing-from-your-own-computer). |
| The domain is down | Use `https://<server IP>:8443/<passcode>` and check OpenLiteSpeed under **Settings › Services**. |

## How it works

For the curious:

- KiwiPanel creates a reserved OpenLiteSpeed virtual host for the hostname, separate from your websites.
- OpenLiteSpeed holds the Let's Encrypt certificate and forwards each request, WebSockets included, to the panel through a Unix socket.
- KiwiPanel's root agent issues and renews the certificate.
- The panel's own HTTPS on port 8443 runs alongside, untouched.

## Related

- [Reverse Proxy](/website/proxy/): forwarding a website to your own application.
- [Creating a Website](/website/create/)
- [Installation](/introduction/install/)
