---
title: "Reverse Proxy"
description: "Put a Node.js, Python, Go or any HTTP application behind OpenLiteSpeed, for a whole website or for one path, with HTTPS, WebSockets and the checks KiwiPanel applies to every backend."
lastUpdated: 2026-12-12
---

A reverse proxy puts an application that speaks HTTP (Node.js, Python, Go, Ruby, a container, another server) behind OpenLiteSpeed. OpenLiteSpeed answers the visitor, handles HTTPS with your website's certificate, and forwards each request to the application, which KiwiPanel calls the **backend**.

There are two kinds:

| | Whole-site proxy | Path-scoped rule |
|---|---|---|
| What it forwards | Every request of the website | Only requests under one path, such as `/api` |
| Where you set it up | **Websites › Create Website**, website type **Reverse Proxy** | The **Reverse Proxy** tab of a PHP website |
| Typical backend | Your own app on this server: `127.0.0.1:3000` | A service on another server with a public address |
| Backend on this server (`127.0.0.1`) or your LAN | Allowed | Refused |
| Who can change it | The website's owner and administrators | Administrators only |
| WebSockets | With an `http` backend | With an `http` backend |

Both need the **Reverse proxy** switch in the website owner's plan (**Users › Plans**, off by default). See [Plans](/users/plans/).

## Quick start

1. Make sure the owner's plan has **Reverse proxy** on.
2. Open **Websites › Create Website**, choose the website type **Reverse Proxy**, and enter the backend, for example `127.0.0.1:3000`, with protocol `HTTP`.
3. Put your program in the website's `app/` folder and start it as the website's user, listening on that address (see [Your program](#your-program)).
4. Point the domain's DNS at the server, then issue a certificate and turn on **Force HTTPS** on the website's [**SSL** tab](/website/ssl/).

:::tip[Let OpenLiteSpeed handle HTTPS]
Keep the backend on plain `http` over `127.0.0.1`. Visitors get HTTPS through the website's certificate, your app needs no certificate of its own, and WebSockets work (they need an `http` backend).
:::

## Whole-site proxy

### Creating one

1. Open **Websites › Create Website** and choose the website type **Reverse Proxy**.
2. Enter the domain, the **Backend URL / Address** as a host and port (`127.0.0.1:3000`) and its **Backend Protocol** (`HTTP` or `HTTPS`).
3. Tick **Enable WebSocket Support** if your app uses WebSockets (Socket.IO, live reload, chat). It needs `HTTP`.
4. Review and confirm. KiwiPanel writes the website's OpenLiteSpeed configuration. If OpenLiteSpeed refuses it, the creation page shows OpenLiteSpeed's own reason and nothing is left behind.

The full wizard is described in [Creating a Website](/website/create/). The website type is fixed at creation: to turn a proxy site into a PHP site, delete it and create it again. A proxy website has no PHP, Apps, Rewrite Rules or .htaccess tabs.

### Your program

KiwiPanel never starts your application. Its place is the website's `app/` folder, next to `public_html`:

```
/home/<owner>/<website user>/app/
```

- The folder is made when the website is created, owned by the website's user, mode `700`: only that user can read it. Never put the program in `public_html`.
- Let KiwiPanel run it: the website's [App](/website/app/) starts the program as the website's user and keeps it running (in the next release). Until then, run it as the website's user yourself, for example with a systemd service.
- The program serves its own static files (CSS, images): OpenLiteSpeed reads nothing in `app/`.
- Backups copy the whole website folder, so `app/` comes back with a restore. A service you made yourself to run it does not: set it up again after a restore or a move.

The **Proxy Backend** card names the folder. A website created before the folder existed has none: make it yourself as the website's user.

### The Proxy Backend card

The **Proxy Backend** card on the website's **Settings** tab changes the **Backend host**, its **Protocol**, **WebSocket support** and the **Response headers sent to visitors**.

When you save:

- KiwiPanel checks the backend and resolves its address (see [Allowed backend addresses](#allowed-backend-addresses)), then rewrites the website's configuration.
- The website **keeps its certificate and its Force HTTPS setting**.
- If OpenLiteSpeed refuses the new configuration, the save is undone completely, the site keeps working as before, and the card says **"Not saved: OpenLiteSpeed refused the new configuration (…). Your settings were not changed."**
- If the owner's plan no longer has **Reverse proxy**, the save is refused: "Reverse proxy hosting is not included in this plan".

### What the backend may be

The backend is a **host and port only**:

| Entered | Result |
|---|---|
| `127.0.0.1:3000` | Accepted |
| `app.internal:8080` | Accepted (the name is resolved when you save) |
| `127.0.0.1:3000/api` | Refused: "proxy backend must be a host and port only (the site's paths are forwarded as they are)" |
| `127.0.0.1:3000?x=1`, `…#frag` | Refused, the same |
| `127.0.0.1:0` | Refused: "port 0 is not a listening port" |
| `user:pass@host:3000` | Refused: credentials are never accepted in the backend |

OpenLiteSpeed forwards each request's own path: a visitor's `/shop/cart` reaches the backend as `/shop/cart`. A path in the backend would not be added in front, so KiwiPanel refuses it rather than ignore it.

### HTTPS for visitors

On the website's [**SSL** tab](/website/ssl/), issue a Let's Encrypt certificate, then switch **Force HTTPS** on. Plain `http://` requests get a `301` to `https://`, except Let's Encrypt's own `/.well-known/acme-challenge/` path, so renewals keep working. The setting survives every Proxy Backend save.

### WebSockets

Tick **WebSocket support** (on the card, or **Enable WebSocket Support** in the wizard). OpenLiteSpeed then forwards WebSocket upgrade requests to the backend and leaves ordinary requests to the proxy.

:::caution[WebSockets need an `http` backend]
OpenLiteSpeed's WebSocket proxy connects to a plain address only. With an `https` backend the save is refused: **"WebSockets need an http backend: OpenLiteSpeed cannot proxy WebSockets to an https backend"**. Use `http` over `127.0.0.1`; visitors still get `wss://` through your certificate.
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

Read the client's address from the **last** entry of `X-Forwarded-For`: the entries before it are whatever the visitor sent.

:::caution[Do not trust `X-Forwarded-Proto`]
OpenLiteSpeed believes an `X-Forwarded-Proto: https` header sent by the visitor. A plain-HTTP request that carries it is not redirected by Force HTTPS, and reaches your backend marked `https`. Never treat `X-Forwarded-Proto` as proof that a request was encrypted, for example to decide whether a login or a secure cookie may be sent.
:::

### When the backend is down or slow

| Backend state | What visitors get |
|---|---|
| Not listening (connection refused) | **503** at once. The site recovers by itself when the backend is back; nothing needs saving. |
| Accepts the connection but never answers | The visitor waits up to **300 seconds**, then gets a **500**. OpenLiteSpeed logs nothing at its default log level. |
| Slow but answering | Served when the answer comes. |

The 300 seconds are OpenLiteSpeed's server-wide connection timeout; no per-website setting shortens it. Make your application answer, or fail fast, rather than hold connections open.

## Path-scoped rules

On a PHP website, the **Reverse Proxy** tab forwards one path to a backend, for example `/api` to a service on another server, while the rest of the site is served as usual. Static and proxy websites do not have this tab.

### Add a rule

1. Open the website's **Reverse Proxy** tab and press **Add Rule**.
2. Fill in the fields below and press **Save rule**.

| Field | Example | Notes |
|---|---|---|
| **Path** | `/api` | Must start with `/`. `/` alone is refused: for a whole site, create a [whole-site proxy](#whole-site-proxy) instead. |
| **Backend URL** | `http://203.0.113.10:8080` | Scheme, host and port only (no path, query or fragment; port 0 refused). Must resolve to a public address, see [below](#allowed-backend-addresses). |
| **Connect timeout (s)** | `10` | 1 to 300 seconds. Stored, but not applied: OpenLiteSpeed has no connect timeout for a proxy backend. |
| **Read timeout (s)** | `60` | 1 to 3600 seconds. How long OpenLiteSpeed waits for the backend's first answer; a backend that accepts and never answers is still held for the server-wide 300 seconds. |
| **Health check path** | `/healthz` | Optional, starts with `/`. |
| **Rule enabled** | on | A disabled rule stays listed and is not written into the website's configuration. |
| **WebSocket support** | off | Needs an `http` backend, as for whole-site proxies. |
| **Retry idempotent requests on 5xx** | off | Stored, but not applied today: OpenLiteSpeed does not retry for this switch. |

### Who can change rules

**Administrators only** add or change rules: a rule makes the server connect to an address, which is why it is not left to website owners. Owners see "Only an administrator can add or change reverse proxy rules. You can see this website's rules and delete them." Adding, changing and deleting also need the owner's plan to have **Reverse proxy**; viewing does not.

### Health

Every 60 seconds KiwiPanel checks each enabled rule's backend: a `GET` of the health check path when one is set (any answer below 500 counts as healthy), otherwise a plain TCP connection. The **Status** column shows **healthy**, **unhealthy**, **pending** (not checked yet) or **disabled**. The check only informs you: an unhealthy rule keeps forwarding, and visitors get OpenLiteSpeed's error page until the backend is fixed.

## Allowed backend addresses

A proxy makes the server connect wherever the backend says, so KiwiPanel resolves the backend when you save and checks the address it gets. The two kinds have different rules, chosen for what each is for:

| Address | Whole-site proxy | Path-scoped rule |
|---|---|---|
| Loopback: `127.0.0.1`, `::1`, `localhost` | Allowed (an app on this server is the usual case) | Refused |
| Private networks: `10/8`, `172.16/12`, `192.168/16`, `fc00::/7`, carrier-grade NAT `100.64/10` | Allowed (a backend on your LAN) | Refused |
| Public addresses | Allowed | Allowed |
| Link-local `169.254/16`, `fe80::/10`, which includes cloud metadata `169.254.169.254` | Refused | Refused |
| The cloud metadata services inside allowed ranges: AWS `fd00:ec2::254`, Alibaba `100.100.100.200` | Refused | Refused |
| Multicast, reserved, unspecified (`0.0.0.0`, `::`) | Refused | Refused |
| A name that does not resolve | Refused | Refused |

### Never the server itself

A backend that is this server's own web server would make the site ask itself for every request. These are refused for both kinds, at loopback and at the server's own addresses:

| Backend | Message |
|---|---|
| Port **80** or **443** | "… is OpenLiteSpeed on this server; use the port your application listens on" |
| KiwiPanel's own port (**8443** by default) | "… is KiwiPanel itself; the panel's own address is set under Settings → Server → Identity, not as a website" |

To reach KiwiPanel at a domain, use the [panel's own address](#the-panels-own-address), never a proxy website.

### The address is checked again, and the configuration holds the address

- KiwiPanel writes the **checked IP address**, never the hostname, into the website's configuration. A backend name whose DNS later changes to a forbidden address cannot redirect the proxy there.
- Every time the configuration is written again, the name is resolved again and every answer is checked again. The stored address is kept while DNS still returns it, so backends behind a CDN or round-robin DNS keep working.
- Because OpenLiteSpeed connects to an IP address, it sends no TLS server name (SNI) to an `https` backend and **does not verify the backend's certificate**. An `https` backend that serves several names on one address may refuse the connection; use `http` on a trusted network, or a backend with one name per address.

## The panel's own address

KiwiPanel itself can be reached at a domain with a trusted certificate, set on **Settings › Server**, **Identity** tab, **Panel address** card, by the root administrator. It is built like a whole-site proxy in front of the panel, but it is **not a website**: it never appears in the website list, no website can use its hostname, and the website pages cannot change it. `https://<server IP>:8443/` keeps working whatever happens to the domain. See [The panel's address](/introduction/domain/).

## Who can do this

- **Whole-site proxy:** the website's owner and administrators create it and change its Proxy Backend card, when the owner's plan has **Reverse proxy**.
- **Path-scoped rules:** administrators add and change them; the owner can view and delete them. Adding, changing and deleting need the owner's plan to have **Reverse proxy**.
- **The panel's own address:** the root administrator.

## Troubleshooting

| Symptom | Likely cause |
|---|---|
| **Reverse Proxy** greyed out in the wizard | The owner's plan does not include reverse proxy websites. |
| "Reverse proxy hosting is not included in this plan" | The owner's plan lost its **Reverse proxy** switch. An administrator switches it on in **Users › Plans**. |
| **503** at once | The backend is not listening: start it, or check the port. |
| The page hangs, then **500** after about 5 minutes | The backend accepted the connection and never answered. |
| WebSocket connects then closes at once | Save the website's Proxy Backend card once with an `http` backend and WebSockets on; older websites get the working setting then. |
| "WebSockets need an http backend" | Switch the backend to `http`, or WebSockets off. |
| "proxy backend must be a host and port only" | Remove the path from the backend; your app receives the visitor's path anyway. |
| "the site would proxy to itself" | The backend points at port 80, 443 or the panel's port on this server. |
| "Not saved: OpenLiteSpeed refused the new configuration" | Nothing changed. The message quotes OpenLiteSpeed's reason; fix the value it names. |
| Path rule refused for `127.0.0.1` | Path rules accept public backends only. For an app on this server, use a whole-site proxy on its own domain or subdomain. |
| "Only an administrator can add or change reverse proxy rules" | Ask an administrator. |
