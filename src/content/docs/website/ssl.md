---
title: "SSL certificates"
description: "Give a website HTTPS with a free Let's Encrypt certificate or your own, renew it, and send visitors to HTTPS."
lastUpdated: 2026-12-12
---

The **SSL** tab of a website issues a free Let's Encrypt certificate, installs a certificate you bring, renews it, and switches **Force HTTPS** on. It is on every website type.

## Quick start

1. Point each domain of the website at this server (an `A` record, and `AAAA` for IPv6) and wait until it resolves.
2. Open **Websites › your site › SSL** and press **Request Certificate** under **Let's Encrypt**.
3. Check the email address and the **Domains to secure**, then press **Request Certificate**.
4. When the certificate is active, switch **Force HTTPS** on under **SSL Settings** and press **Save Settings**.

## Let's Encrypt

The **Request Certificate** dialog asks for:

- **Email address**: filled in with `admin@<your domain>`. Let's Encrypt uses it only for expiry reminders. Use an address that receives mail.
- **Domains to secure**: every domain of the website, all ticked. Untick a name whose DNS does not point here yet, or the whole request fails.

Let's Encrypt checks each name by asking this server, on port **80**, for a file in the website's `/.well-known/acme-challenge/` folder. KiwiPanel writes that file itself. So:

- the DNS of every ticked name must point at this server;
- port 80 must be open in the firewall, also when the website uses only HTTPS;
- Force HTTPS never redirects that folder, so renewals keep working.

## Your own certificate

Under **Custom Certificate**, press **Upload Certificate** and paste, in PEM form:

- **Certificate**;
- **Private Key**, which must match the certificate;
- **Certificate Chain** (optional), the intermediate certificates of your certificate authority.

KiwiPanel does not renew an uploaded certificate. Upload the new one before it expires. One certificate cannot be uploaded to two websites on the same server.

## What the tab shows

- A banner as the expiry approaches: from 30 days, then a warning from 14 days, and a red one from 7 days and once it has expired.
- **SSL Status**: **SSL Active**, **SSL Expired**, **SSL Pending** or **No SSL**.
- **Certificate Details**: issuer, common name, issued and expiration dates with the days left, covered domains, serial number and SHA-256 fingerprint.
- **Event History** and **Certificate History**: each certificate the website has had, with its provider, domains and dates.

## Renewal

With **Auto Renew** on, KiwiPanel checks every 12 hours and renews a Let's Encrypt certificate 30 days before it expires. When a renewal fails, an **Auto-Renewal Failed** card shows the reason and the attempts (up to 5). After 5 failed attempts it waits 24 hours, then tries again.

**Renew Now** under **Quick Actions** renews at once. Only Let's Encrypt certificates can be renewed this way.

Renewal waits while a website is in [Recently deleted](/website/recently-deleted/), and resumes once it is restored.

## Force HTTPS

**Force HTTPS** sends every plain `http://` request to the same address on `https://` with a `301`, except Let's Encrypt's own challenge folder. It needs an active certificate: without one the switch is disabled.

It is part of the web server's configuration, not the `.htaccess`, so it applies before the website's own rules. OpenLiteSpeed applies only the rewrite rules of a `.htaccess`, never Apache directives (`Header`, `ExpiresByType`, `Order`/`Deny`, `AuthType`, `php_value`, `Options`). A changed document-root `.htaccess` is applied within about a minute (seconds when saved in the file manager). KiwiPanel's own rules (Rewrite Rules tab, WordPress hardening, Force HTTPS) live in the web server's configuration and win over the `.htaccess`.

On a proxy website the switch rewrites the website's configuration. If OpenLiteSpeed refuses it, nothing changes and the page says "Not saved: OpenLiteSpeed refused the new configuration (…). Force HTTPS was not changed." See [Reverse Proxy](/website/proxy/#https-for-visitors).

A website imported from another server that had Force HTTPS on shows "It was on before this website was imported: it turns on by itself when the certificate is installed."

## HSTS

**HSTS** under **SSL Settings** makes the website send `Strict-Transport-Security: max-age=31536000`: a browser that sees it uses only `https://` for the domain for a year, without trying `http://` first. It is off by default and needs an active certificate. It covers the domain itself, never its subdomains, because a domain may hold other websites under it.

Think before turning it on. The page asks first: a browser that has seen the header refuses plain `http://` for that domain for a year, even if you turn HSTS off or remove the certificate later. Leave it off if the website or a plugin already sends this header.

Turning it on or off changes only that header in the website's web server configuration. The setting travels with the website's backups and moves.

A proxy website has no switch: add `Strict-Transport-Security: max-age=31536000` to the response headers on its [Proxy Backend](/website/proxy/) page.

## Download and remove

- **Download Certificate** downloads a zip with `cert.pem`, `chain.pem` and `privkey.pem`. The private key is in it: keep the file safe.
- **Remove Certificate**, **Remove**, removes the certificate and turns HTTPS off for the website. Visitors who come by `https://` get a browser error.

## Who can do this

The website's owner and every administrator. A demo account sees the tab and cannot change anything.

## Troubleshooting

| Message | Cause and what to do |
|---|---|
| "DNS not configured — Make sure your domain's A record points to this server's IP address, then try again." | A ticked name does not resolve, or resolves elsewhere. Fix the DNS, or untick that name. |
| "Server unreachable — Let's Encrypt couldn't reach your server on port 80. Check that port 80 is open in your firewall." | Port 80 is closed or blocked before the server. |
| "Domain verification failed — …" | Let's Encrypt reached a server, but not this one, or not this website. Check every ticked name's DNS, including `AAAA` records. |
| "Rate limit reached — Too many certificate requests for this domain. Please wait an hour and try again." | Let's Encrypt's own limit. Wait, then try once. |
| "Invalid domain — This domain name cannot be used with Let's Encrypt. Check for typos." | The name is not a public domain, or is misspelled. |
| "Invalid email — The email address is not accepted by Let's Encrypt. Use a different email." | Change the email address in the dialog. |
| "Certificate request failed. Please check your domain's DNS configuration and try again." | Another failure. Check the DNS and port 80, then try again. |
| "private key does not match certificate" | The key pasted is not the certificate's own key. |
| "this certificate is already installed on this website: nothing was changed" | It is the certificate already in use. |
| "this certificate is already used by another website on this server…" | One certificate cannot be uploaded to two websites yet. |
| **Force HTTPS** is greyed out | The website has no active certificate. |
| "Only Let's Encrypt certificates can be renewed automatically" | The certificate was uploaded: upload its successor. |
