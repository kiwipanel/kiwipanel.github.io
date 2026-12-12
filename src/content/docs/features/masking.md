---
title: "Masking the server's default page"
description: "Replace the page your server shows on its bare IP address with a decoy, so that visitors and scanners do not see that it runs KiwiPanel."
lastUpdated: 2026-12-12
---

Anyone who opens your server by its IP address, such as `http://203.0.113.10/`, or by a domain that points to it but has no website yet, gets the server's **default page**. Out of the box that page is KiwiPanel's own welcome page, the one you saw [right after installing](/introduction/install/#successful-installation). It tells every visitor, and every scanner that sweeps the internet, which control panel the server runs.

**Masking** replaces that page with a decoy: a stock Apache, Nginx, LiteSpeed, Cloudflare or Windows Server page. One command, no restart, and your websites are not touched.

## Quick start

On the server, as root:

```bash
kiwipanel mask ols
```

Then open `http://<your server IP>/` in a browser: it shows LiteSpeed's plain "404 Not Found" page instead of KiwiPanel's.

To choose another disguise, run the command again with another name (see [the pages](#the-pages)). The last one you run wins.

## The pages

| Command | What visitors see | Pick it when |
|---|---|---|
| `kiwipanel mask ols` | LiteSpeed's "404 Not Found" page, "Proudly powered by LiteSpeed Web Server" | You want the most believable choice: the server really runs OpenLiteSpeed, and its `Server: LiteSpeed` header agrees with the page. |
| `kiwipanel mask nginx` | Nginx's bare "404 Not Found" page | The server should look like a plain Nginx box. |
| `kiwipanel mask apache` | "Apache2 Ubuntu Default Page: It works" | The server should look like a freshly installed Apache. |
| `kiwipanel mask cf` | A Cloudflare "502: Bad gateway" error page | The server should look like it sits behind Cloudflare with its origin down. |
| `kiwipanel mask windows` | IIS's "403 - Forbidden: Access is denied." | The server should look like a Windows Server. |

`kiwipanel mask` alone lists them. For example, `kiwipanel mask windows`:

![The kiwipanel mask command listing the pages, then kiwipanel mask windows](/static/mask.png)

and the server's IP address in a browser afterwards:

![The IIS "403 - Forbidden" page shown on the server's IP address](/static/windows.png)

:::tip[Which one?]
Choose **`ols`**. A page that names another web server can be caught out by anyone who reads the response headers (see [What masking does not hide](#what-masking-does-not-hide)); the LiteSpeed page cannot, because it tells the truth about the web server and only hides the panel.
:::

## What it changes

| | |
|---|---|
| **The file** | `/home/kiwiweb/default_site/index.html`, the home page of OpenLiteSpeed's catch-all site (`KiwiPanel` in the server configuration, mapped to `*` on ports 80 and 443). |
| **How** | The new page is written beside the old one and renamed over it, so a visitor never sees half a page. The file keeps its permissions (`644`); it is owned by root afterwards. |
| **Restart** | None. OpenLiteSpeed serves the new file on the next request. |
| **Your websites** | Untouched. Every website has its own domain and its own folder; only requests that match no website reach the default page. |
| **The panel** | Untouched. `https://<IP>:8443/<passcode>` and the panel's own address work as before. |

## What masking does not hide

Masking changes the **page**. A careful look at the server still shows more than the page:

- **The status code is 200.** The "404 Not Found" and "403 Forbidden" pages are served as an ordinary page, with `HTTP/1.1 200 OK`. A browser shows the error text; a scanner that reads the status sees a page that loaded.
- **The `Server` header says `LiteSpeed`** on every answer, whichever page you chose. That is why `ols` is the most convincing choice.
- **HTTPS on the IP address uses the panel's self-signed certificate**, whose organisation field reads `KiwiPanel` (`O=KiwiPanel, CN=<your IP>`). Anyone who opens `https://<IP>/` and inspects the certificate sees it.
- **Port 8443 answers.** The panel's login stays behind its passcode: without it, the panel answers `404`. Masking does not close the port; a firewall rule that allows 8443 only from your own addresses does.

So masking keeps KiwiPanel off the casual visitor's screen and out of the simplest scans. It is not a way to make the server invisible.

:::note
The website pages of KiwiPanel are not affected by any of this: a website with its own domain and certificate shows its own content and its own certificate.
:::

## Undo: back to KiwiPanel's page

KiwiPanel's original page is kept in its configuration folder. Copy it back:

```bash
\cp /opt/kiwipanel/config/lsws/vhosts/KiwiPanel/index.html /home/kiwiweb/default_site/index.html
```

(`\cp` skips root's `cp -i` alias, which would otherwise ask before overwriting.)

## Your own page

The default page is a plain HTML file, so you can write your own: a holding page, your company's name, an empty page. Edit `/home/kiwiweb/default_site/index.html` as root. Keep it named `index.html`: it is the only file the default site serves as its home page.

:::caution[Keep the folder as it is]
Change the file, never the folder `/home/kiwiweb/default_site/` itself: OpenLiteSpeed refuses a document root owned by `root`, and if it does, **no website can be created or changed** until the owner is put back (`kiwiweb`). `kiwipanel repair vhosts --check-only` names this problem if it ever happens.
:::

## Known limitations

- **`kiwipanel mask php`** writes an `index.php` beside the page, but the default site serves only `index.html` as its home page, so this command changes nothing a visitor sees. Use one of the other pages.
- The Cloudflare page's browser tab reads "Cloudeflare", a misspelling a careful visitor may notice.
- Masking is a command-line feature only; the panel has no page for it.

## Who can do this

Root on the server. Every `kiwipanel` command refuses to run as another user. Administrators in the panel cannot change the default page.

## Troubleshooting

| Problem | What to do |
|---|---|
| The IP address still shows KiwiPanel's page | Reload without the browser's cache, or open it with `curl http://<IP>/`. Check that the command printed no error. |
| `kiwipanel mask php` changed nothing | Expected: see [Known limitations](#known-limitations). Use another page. |
| No website can be created or changed after editing the default page by hand | Run `kiwipanel repair vhosts --check-only`. If it names `/home/kiwiweb/default_site`, give the folder back to `kiwiweb`: `chown kiwiweb:kiwiweb /home/kiwiweb/default_site`. |

## Related

- [Installation](/introduction/install/): the default page, the panel's addresses and the ports the installer opens.
- `kiwipanel repair vhosts`: checks the server's website configuration, the default site's folder included.
