---
title: "Website Settings"
description: "The website's Settings tab: its name, the proxy backend, password protection, and the cards that are saved but not applied to the web server yet."
lastUpdated: 2026-12-12
---

The **Settings** tab of a website (**Websites › your site › Settings**) holds the website's name, the proxy backend of a proxy site, password protection, and the **Danger Zone** with **Delete**.

:::caution[Several cards are saved but not applied yet]
On this tab, suspend, redirects, directory listing, hotlink protection, IP blocking, static content (gzip and cache times), resource limits and index files change nothing on the web server yet. Some are stored, some are not even stored. Applying them is planned; see the [roadmap](/roadmap/). The cards that work today are **General** (the name), **Proxy Backend**, **HTTP Authorization** and **Delete Website**.
:::

## Quick start

- To rename the website in the panel: **General**, change **Website Name**, **Save Changes**.
- To protect a folder or the whole site with a password: **HTTP Authorization** (see [Password protection](/website/password-protection/)).
- To change a proxy site's backend: **Proxy Backend** (see [Reverse Proxy](/website/proxy/#the-proxy-backend-card)).
- To redirect a URL: use the **Rewrite Rules** tab, not the **Redirects** card here (see [Rewrite rules](/website/rewrite-rules/)).
- To delete the website: **Danger Zone**, **Delete Website**.

## The cards

The menu on the left of the tab depends on the website type:

| Card | PHP | Static | Proxy | Applied to the web server? |
|---|---|---|---|---|
| General | Yes | Yes | Yes | The name only, which is a panel label. The status is not applied. |
| Proxy Backend | | | Yes | Yes |
| Security | Yes | Yes | | No |
| HTTP Authorization | Yes | Yes | | Yes |
| Redirects | Yes | Yes | | No |
| Index Files | Yes | Yes | | No |
| Static Content | Yes | Yes | | No |
| Resource Limits | Yes | Yes | | No |
| Object Cache | Yes | Yes | Yes | Yes (in the release after v0.9.53; see [Object Cache](/website/object-cache/)) |
| Node.js | Yes | Yes | Yes | Yes (in the release after v0.9.53; see [Node.js](/website/nodejs/)) |
| Danger Zone | Yes | Yes | Yes | **Delete Website** only |

A static site also shows a **Static site** note with its document root and index files. The index files chosen for a static site when it was created are applied.

### General

- **Website Name**: a friendly name for the website in the panel, up to 64 characters, different from every other website's. It does not change the domain, the website's folder or the web server's configuration.
- **Document Root**: the folder the website is served from, with a copy button. It cannot be changed here.
- **Website Status**, **Active** or **Suspended**: only marks the website. A suspended website stays online. See [Suspend](#suspend) below.

Press **Save Changes**.

### Proxy Backend

Shown for a proxy website only: the backend address and scheme, WebSockets and the response headers. It is described in [Reverse Proxy](/website/proxy/#the-proxy-backend-card).

### Security

**Hotlink Protection**, **Directory Listing** and **IP Blocking** change nothing on the web server. The **Add IP** button does nothing.

To refuse visitors by address, use the server's firewall (an administrator's task). To refuse requests for a path, add a **Rewrite** rule with the `F` flag on the [Rewrite rules](/website/rewrite-rules/) tab.

### HTTP Authorization

Password protection for the whole site or for folders. This card works: see [Password protection](/website/password-protection/).

### Redirects

The **Source Path**, **Target URL** and **Type** (301 or 302) are stored and listed, but no redirect is made. Add the redirect as a **Redirect** rule on the [Rewrite rules](/website/rewrite-rules/) tab instead.

### Index Files

**Index File Priority** is not stored and not applied.

### Static Content

**Gzip** and **Browser Cache Expiry** (CSS and JavaScript, images, fonts) are not applied. Today the card's save button fails in the browser and nothing is sent.

### Resource Limits

**Max Connections**, **Connection Timeout**, **Request Timeout** and **Max Request Body Size** are stored but not applied. The PHP upload and memory limits are on the [PHP tab](/website/phpsetting/).

## Danger Zone

### Suspend

**Suspend Website** asks for confirmation and says visitors "will see a suspended page". That is not true today: suspending only marks the website as suspended in the panel, and it stays online. Making suspend take the website offline is planned; see the [roadmap](/roadmap/).

To take a website offline today, delete it: it waits offline in [Recently deleted](/website/recently-deleted/), and a full administrator can restore it exactly as it was.

### Reset Website

**Reset Website** shows a success message, "Website settings have been reset to defaults.", but resets nothing.

### Delete Website

Opens the delete dialog. The website goes offline and waits in [Recently deleted](/website/recently-deleted/), unless **Delete it permanently now** is ticked. The dialog is described in [Deleting a website](/website/create/#deleting-a-website).

## Who can do this

The website's owner and every administrator can open the tab and use every card on it. A demo account sees it and cannot save. **Also delete its backups**, in the delete dialog, is offered to full administrators only.

## Troubleshooting

| Symptom | Cause and what to do |
|---|---|
| A suspended website still answers | Suspend only marks it. Delete it (it waits offline in Recently deleted) if it must go offline. |
| A redirect added in **Redirects** does nothing | That card is not applied. Add the redirect on the **Rewrite Rules** tab. |
| Directory listing, gzip, a limit or an index file change has no effect | Those cards are not applied yet. |
| **Save** on **Static Content** does nothing | The card's save fails in the browser; nothing is sent, and the settings would not be applied anyway. |
| **Reset Website** said it reset the settings, but nothing changed | It does nothing today. |
| No **HTTP Authorization** card on a proxy website | The card is shown for PHP and static websites only. |
