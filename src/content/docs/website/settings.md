---
title: "Website Settings"
description: "The website's Settings tab: its name, security, redirects, index files, compression and caching, PHP processes, password protection, suspend and delete."
lastUpdated: 2026-12-27
---

The **Settings** tab of a website (**Websites › your site › Settings**) holds the website's name, its web server settings, password protection, and the **Danger Zone** with **Suspend** and **Delete**.

Every card on this tab is applied to the web server when you save it (since v0.9.53). A save the web server refuses changes nothing, and the page says so.

## Quick start

- To rename the website in the panel: **General**, change **Website Name**, **Save Changes**.
- To send an old address to a new one: **Redirects**, **Add Redirect Rule**.
- To block an address: **Security**, **Blocked IP addresses**.
- To protect a folder or the whole site with a password: **HTTP Authorization** (see [Password protection](/website/password-protection/)).
- To change a proxy site's backend: **Proxy Backend** (see [Reverse Proxy](/website/proxy/#the-proxy-backend-card)).
- To take the website offline for a while: **Danger Zone**, **Suspend** (administrators only).
- To delete the website: **Danger Zone**, **Delete Website**.

## The cards

The menu on the left of the tab depends on the website type:

| Card | PHP | Static | Proxy |
|---|---|---|---|
| General | Yes | Yes | Yes |
| Proxy Backend | | | Yes |
| Security | Yes | Yes | |
| HTTP Authorization | Yes | Yes | Yes |
| Redirects | Yes | Yes | |
| Index Files | Yes | Yes | |
| Compression & Caching | Yes | Yes | |
| PHP Processes | Yes | | |
| Object Cache | Yes | Yes | Yes |
| Node.js | Yes | Yes | Yes |
| Danger Zone | Yes | Yes | Yes |

A static site also shows a **Static site** note with its document root and index files.

### General

- **Website Name**: a friendly name for the website in the panel, up to 64 characters, different from every other website's. It does not change the domain, the website's folder or the web server's configuration.
- **Document Root**: the folder the website is served from, with a copy button. It cannot be changed here.
- **Website Status**: shown only. An administrator suspends or resumes the website in the [Danger Zone](#suspend) or on its Overview.

Press **Save Changes**.

### Proxy Backend

Shown for a proxy website only: the backend address and scheme, WebSockets and the response headers. It is described in [Reverse Proxy](/website/proxy/#the-proxy-backend-card).

### Security

- **Directory listing**: shows a list of files in a folder that has no index file. Off by default: such a folder answers 404. Files whose name starts with a dot are never listed. Leave it off unless the folder is meant to be browsed, because a listing shows every file in it. See [How to show a folder's files](/tutorial/showfolder/).
- **Hotlink protection**: refuses this website's files to pages of other websites. A page elsewhere that embeds one of the files gets 403.
  - **File extensions to protect**: up to 20, such as `jpg`, `png`, `mp4`.
  - **Other websites allowed to embed them**: up to 20 host names. This website's own domains, with and without `www.`, are always allowed.
  - **Allow requests that name no page**: on by default. It covers a file opened directly and browsers that send no referrer. Turning it off also refuses some of this website's own visitors whose browser or privacy tool sends no referrer.
- **Blocked IP addresses**: up to 200 addresses or networks (such as `203.0.113.7` or `203.0.113.0/24`). They get 403 for every page of this website; other websites are not affected.

:::caution[Behind a CDN, blocking an address does not work]
Behind a CDN or proxy such as Cloudflare, the web server sees the CDN's address, not the visitor's. Block the visitor in the CDN instead.
:::

Press **Save Changes**.

### HTTP Authorization

Password protection for the whole site or for folders: see [Password protection](/website/password-protection/).

### Redirects

Sends visitors of an old path to a new address.

- **Source Path**: the path to redirect from. It is matched exactly, with or without a trailing slash.
- **Target URL**: a full URL or a path on this website.
- **Type**: **301 Permanent** or **302 Temporary**.

A redirect applies at once and wins over the website's own `.htaccess` rules. The redirects are also listed, read-only, on the [Rewrite rules](/website/rewrite-rules/) tab. For a redirect by pattern, add a rule on that tab instead.

### Index Files

**Index File Priority** is the list of file names the web server looks for when a visitor opens a folder, in order, separated by commas: for example `index.php, index.html, index.htm`. Up to 10 names. The first one found is served.

### Compression & Caching

- **Compression**: compresses text files (HTML, CSS, JavaScript) with Brotli or gzip. On by default. Turn it off only when something in front of the website (a CDN) compresses instead, or for a program that must not receive compressed files.
- **Browser caching**: how many hours visitors' browsers keep **CSS & JavaScript**, **Images** and **Fonts** before asking again.
  - Empty: the server's default, 7 days.
  - `0`: browsers ask every time.
  - Longer times load faster but delay an update to a file that keeps its name.

Password-protected folders are never kept by browsers or CDNs, whatever is set here.

### PHP Processes

Shown for a PHP website only. **PHP processes** is how many of this website's PHP requests run at the same time, from 1 to 200, default 10. Further requests wait their turn, so one busy website cannot take every PHP process of the server.

- The number is rounded up to a multiple of the web server's workers (one per CPU).
- Saving restarts the website's PHP. A request running at that moment finishes.
- Only an administrator can change it.

The upload size, the memory and the longest run of a PHP script are on the [PHP tab](/website/phpsetting/). Connection counts and timeouts cannot be set per website: OpenLiteSpeed has them for the whole server only.

### Object Cache and Node.js

See [Object Cache](/website/object-cache/) and [Node.js](/website/nodejs/) (both since v0.9.54).

## Danger Zone

### Suspend

**Suspend** takes the website offline without deleting anything (since v0.9.53). Only an administrator sees the button, and only an administrator can resume.

While a website is suspended:

- Every address of the website answers 403, and none of its code runs.
- Its cron jobs stop, and its certificate is not renewed.
- App installs, WordPress Toolkit actions and staging copies are refused.
- Its files, databases and backups are kept. Backups, restores, the file manager and the terminal still work.

The administrator can give a reason, which the website's owner sees. **Resume** puts the website back online and renews its certificate if it is due.

A suspended website that is deleted and then restored from [Recently deleted](/website/recently-deleted/) is still suspended. A move to another server keeps it suspended too.

### Delete Website

Opens the delete dialog. The website goes offline and waits in [Recently deleted](/website/recently-deleted/), unless **Delete it permanently now** is ticked. The dialog is described in [Deleting a website](/website/create/#deleting-a-website).

## Backups and moves

A backup carries these settings and the redirects with the website. An import or a move to another server applies them before the website opens there.

## Who can do this

| Who | What |
|---|---|
| The website's owner | Opens the tab and saves every card except **PHP Processes**. Cannot suspend or resume. |
| Administrators | Everything, including **PHP Processes**, **Suspend** and **Resume**. |
| Full administrators | Also **Also delete its backups** in the delete dialog. |
| Demo accounts | See the tab and cannot save. |

## Troubleshooting

| Symptom | Cause and what to do |
|---|---|
| A save says nothing was changed | The web server refused the new configuration, and the previous settings are still in place. Check the value named in the message. |
| A blocked address still reaches the website | The website is behind a CDN or proxy, so the web server sees the CDN's address. Block the visitor in the CDN. |
| Hotlink protection refuses some of the website's own visitors | Their browser sends no referrer. Turn **Allow requests that name no page** back on. |
| A redirect does not fire | The source is matched exactly. Check the path, and use a rule on the **Rewrite Rules** tab for a pattern. |
| A changed CSS or image file still shows the old version | The browser keeps it for the time set under **Browser caching**. Lower the time, or give the changed file a new name. |
| No **Suspend** button | Only an administrator can suspend or resume a website. |
| No **Security**, **Redirects** or **Index Files** card on a proxy website | A proxy website forwards every request to its backend; set these in the backend program. |
