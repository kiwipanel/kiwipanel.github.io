---
title: Reverse Proxy
description: Put a Node.js, Python, Go or any HTTP application behind OpenLiteSpeed, for a whole website or for one path, with HTTPS, WebSockets and the checks KiwiPanel applies to every backend.
---

# Reverse Proxy

KiwiPanel can put an application that speaks HTTP (Node.js, Python, Go, Ruby, a container, another server) behind OpenLiteSpeed. OpenLiteSpeed answers the visitor, handles HTTPS with your website's certificate, and forwards each request to the application, which KiwiPanel calls the **backend**.

There are two kinds, and they suit different jobs:

| | Whole-site proxy | Path-scoped rule |
|---|---|---|
| What it forwards | Every request of the website | Only requests under one path, such as `/api` |
| Where you set it up | **Websites → Create**, website type **Reverse Proxy** | **Websites → (your site) → Reverse Proxy** tab of a PHP or static site |
| Typical backend | Your own app on this server: `127.0.0.1:3000` | A service on another server with a public address |
| Backend on this server (`127.0.0.1`) or your LAN | ✅ Allowed | ❌ Refused |
| Who can change it | The website's owner and administrators | Administrators only |
| WebSockets | ✅ With an `http` backend | ✅ With an `http` backend |

::: tip Let OpenLiteSpeed handle HTTPS
Issue the website's free Let's Encrypt certificate on its **SSL** tab and keep the backend on plain `http` over `127.0.0.1`. Visitors get HTTPS, your app needs no certificate of its own, and WebSockets work (they need an `http` backend).
:::

## Whole-site proxy

### Creating one

1. **Websites → Create**, choose the website type **Reverse Proxy**.
2. Enter the domain, the **backend** as a host and port (`127.0.0.1:3000`) and its scheme (`http` or `https`).
3. Tick **Enable WebSocket Support** if your app uses WebSockets (Socket.IO, live reload, chat). It needs `http`.
4. Create. KiwiPanel writes the vhost and maps the domain. If OpenLiteSpeed refuses the configuration, the creation page shows OpenLiteSpeed's own reason and nothing is left behind.

The website type is fixed at creation: to turn a proxy site into a PHP site, delete it and create it again. A proxy site has the **Proxy Backend** card under **Settings**, plus the **SSL**, **Files** and **Database** tabs; PHP and rewrite settings do not apply to it.

### The Proxy Backend card

**Websites → (your site) → Settings → Proxy Backend** changes the backend, its scheme, WebSockets and the response headers.

When you save:

- KiwiPanel checks the backend and resolves its address (see [Allowed backend addresses](#allowed-backend-addresses)), then rewrites the vhost.
- The website **keeps its certificate and its Force HTTPS setting**.
- If OpenLiteSpeed refuses the new configuration, the save is undone completely, the site keeps working as before, and the card says **"Not saved: OpenLiteSpeed refused the new configuration (…). Your settings were not changed."**

### What the backend may be

The backend is a **host and port only**:

| Entered | Result |
|---|---|
| `127.0.0.1:3000` | ✅ |
| `app.internal:8080` | ✅ (the name is resolved when you save) |
| `127.0.0.1:3000/api` | ❌ "proxy backend must be a host and port only (the site's paths are forwarded as they are)" |
| `127.0.0.1:3000?x=1`, `…#frag` | ❌ the same |
| `127.0.0.1:0` | ❌ "port 0 is not a listening port" |
| `user:pass@host:3000` | ❌ credentials are never accepted in the backend |

OpenLiteSpeed forwards each request's own path: a visitor's `/shop/cart` reaches the backend as `/shop/cart`. A path in the backend would not be prefixed, so KiwiPanel refuses it rather than ignore it silently.

### HTTPS for visitors

On the website's **SSL** tab, issue a Let's Encrypt certificate, then switch **Force HTTPS** on. Plain `http://` requests get a `301` to `https://`, except Let's Encrypt's own `/.well-known/acme-challenge/` path, so renewals keep working.

::: info How Force HTTPS works on a proxy site
OpenLiteSpeed ignores rewrite rules inside a proxy context, so KiwiPanel writes the redirect as a vhost-level rule. It is stored with the site and survives every Proxy Backend save.
:::

### WebSockets

Tick **WebSocket support** (on the card, or **Enable WebSocket Support** in the wizard). KiwiPanel then writes OpenLiteSpeed's own WebSocket proxy, a vhost-level `websocket` block, which forwards only the upgrade requests and leaves ordinary requests to the proxy.

::: warning WebSockets need an `http` backend
OpenLiteSpeed's WebSocket proxy connects to a plain address only. With an `https` backend the save is refused: **"WebSockets need an http backend: OpenLiteSpeed cannot proxy WebSockets to an https backend"**. Use `http` over `127.0.0.1`; visitors still get `wss://` through your certificate.

Before 31 October 2026 the switch wrote a setting that OpenLiteSpeed ignores: the handshake was answered and no message ever reached the backend. Websites created before then get the working block at their next Proxy Backend save.
:::

### Response headers

The headers box sets **response headers sent to visitors**, such as `X-Frame-Options: SAMEORIGIN`. It never adds a header to the request your backend receives, and it expands no variable: a value is written exactly as typed.

Header names that usually carry secrets (`Authorization`, `Cookie`, `X-Api-Key`, names containing `token`, `secret`, `password`, …) are refused, because every visitor would receive them.

### What your backend receives

OpenLiteSpeed passes the visitor's request as it came, plus:

| Header | Value |
|---|---|
| `Host` | The domain the visitor asked for |
| `X-Forwarded-Host` | The same |
| `X-Forwarded-For` | The visitor's address, appended to any value already present (not added for a visitor at `127.0.0.1`) |
| `X-Forwarded-Proto` | `https`, on HTTPS requests |

Behind Cloudflare's proxy, OpenLiteSpeed trusts Cloudflare's addresses by itself, so the address it appends is the real visitor's. A forged `X-Forwarded-For` from an ordinary visitor does not change it.

### When the backend is down or slow

| Backend state | What visitors get |
|---|---|
| Not listening (connection refused) | **503** at once. The site recovers by itself when the backend is back; nothing needs saving. |
| Accepts the connection but never answers | The visitor waits up to **300 seconds**, then gets a **500**. OpenLiteSpeed logs nothing at its default log level. |
| Slow but answering | Served when the answer comes. |

The 300 seconds are OpenLiteSpeed's server-wide connection timeout; no per-website setting shortens it. Make your application answer, or fail fast, rather than hold connections open.

## Path-scoped rules

On a PHP or static website, the **Reverse Proxy** tab forwards one path to a backend, for example `/api` to a service on another server, while the rest of the site is served as usual.

### Who can change rules

**Administrators only** add or change rules: a rule makes the server connect to an address, which is why it is not left to website owners. Owners can see the rules on their sites and delete them. Adding, changing and deleting also require a plan with **Reverse Proxy** allowed; reading does not.

### The fields

| Field | Example | Notes |
|---|---|---|
| **Path** | `/api` | Must start with `/`. `/` alone is refused: for a whole site, create a [whole-site proxy](#whole-site-proxy) instead. |
| **Backend** | `http://203.0.113.10:8080` | Scheme, host and port only (no path, query or fragment; port 0 refused). Must resolve to a public address, see [below](#allowed-backend-addresses). |
| **Connection timeout** | `10` | 1 to 300 seconds. Stored; OpenLiteSpeed's proxy has no per-backend connection timeout to apply it to. |
| **Read timeout** | `60` | 1 to 3600 seconds. Written as how long OpenLiteSpeed waits for the backend's first answer; a backend that accepts and never answers is still held for the server-wide 300 seconds. |
| **Health check path** | `/healthz` | Optional, starts with `/`. |
| **Rule enabled** | on | A disabled rule stays listed and is not written into the vhost. |
| **WebSocket support** | off | Needs an `http` backend, as for whole-site proxies. |

### Health

Every 60 seconds KiwiPanel checks each enabled rule's backend: a `GET` of the health check path when one is set (any answer below 500 counts as healthy), otherwise a plain TCP connection. The table shows **healthy**, **unhealthy**, **pending** (not checked yet) or **disabled**. The check only informs you: an unhealthy rule keeps forwarding, and visitors get OpenLiteSpeed's error page until the backend is fixed.

## Allowed backend addresses

A proxy makes the server connect wherever the backend says, so KiwiPanel resolves the backend when you save and checks the address it gets. The two kinds have different rules, chosen for what each is for:

| Address | Whole-site proxy | Path-scoped rule |
|---|---|---|
| Loopback: `127.0.0.1`, `::1`, `localhost` | ✅ (an app on this server is the usual case) | ❌ |
| Private networks: `10/8`, `172.16/12`, `192.168/16`, `fc00::/7`, carrier-grade NAT `100.64/10` | ✅ (a backend on your LAN) | ❌ |
| Public addresses | ✅ | ✅ |
| Link-local `169.254/16`, `fe80::/10`, which includes cloud metadata `169.254.169.254` | ❌ | ❌ |
| The cloud metadata services inside allowed ranges: AWS `fd00:ec2::254`, Alibaba `100.100.100.200` | ❌ | ❌ |
| Multicast, reserved, unspecified (`0.0.0.0`, `::`) | ❌ | ❌ |
| A name that does not resolve | ❌ | ❌ |

### Never the server itself

A backend that is this server's own web server would make the site ask itself for every request. These are refused for both kinds, at loopback and at the server's own addresses:

| Backend | Message |
|---|---|
| Port **80** or **443** | "… is OpenLiteSpeed on this server; use the port your application listens on" |
| KiwiPanel's own port (**8443** by default) | "… is KiwiPanel itself; the panel's own address is set under Settings → Server → Identity, not as a website" |

To reach KiwiPanel at a domain, use the [panel's own address](#the-panel-s-own-address), never a proxy website.

### The address is checked again, and the vhost holds the address

- KiwiPanel writes the **vetted IP address**, never the hostname, into the vhost. A backend name whose DNS later changes to a forbidden address cannot redirect the proxy there.
- Every time the vhost is written again, the name is resolved again and every answer is checked again. The stored address is kept while DNS still returns it, so backends behind a CDN or round-robin DNS keep working.
- Because OpenLiteSpeed connects to an IP address, it sends no TLS server name (SNI) to an `https` backend and **does not verify the backend's certificate**. An `https` backend that serves several names on one address may refuse the connection; use `http` on a trusted network, or a backend with one name per address.

## The panel's own address

KiwiPanel itself can be reached at a domain with a trusted certificate, set under **Settings → Server → Identity → Panel address** by the root administrator. It is built like a whole-site proxy, a reserved vhost in front of the panel, but it is **not a website**: it never appears in the website list, no website can use its hostname, and the website routes cannot change it. `https://<server IP>:8443/` keeps working whatever happens to the domain.

## Troubleshooting

| Symptom | Likely cause |
|---|---|
| **503** at once | The backend is not listening: start it, or check the port. |
| The page hangs, then **500** after about 5 minutes | The backend accepted the connection and never answered. |
| WebSocket connects then closes at once | A site saved before 31 October 2026: save its Proxy Backend card once (with an `http` backend). |
| "WebSockets need an http backend" | Switch the backend to `http`, or WebSockets off. |
| "proxy backend must be a host and port only" | Remove the path from the backend; your app receives the visitor's path anyway. |
| "the site would proxy to itself" | The backend points at port 80, 443 or the panel's port on this server. |
| "Not saved: OpenLiteSpeed refused the new configuration" | Nothing changed. The message quotes OpenLiteSpeed's reason; fix the value it names. |
| Path rule refused for `127.0.0.1` | Path rules accept public backends only. For an app on this server, use a whole-site proxy on its own domain or subdomain. |
