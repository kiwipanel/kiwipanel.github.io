---
title: "Creating a Website"
description: "Create a PHP, reverse proxy or static website in KiwiPanel, with its domain, owner, optional database and WordPress, and follow its provisioning step by step."
lastUpdated: 2026-12-18
---

**Websites › Create Website** makes a new website: an isolated Linux user, the website's folders, the OpenLiteSpeed configuration and, if you ask, a MariaDB database and WordPress.

## Quick start

1. Open **Websites › Create Website**.
2. Go through the steps at the top with **Next**: **Identity & Domains**, **Website Type**, **Database**.
3. On the last step press **Review & Continue**. The **Review** page opens.
4. Check the **Review Website Configuration** page and press **Confirm & Create**.
5. Follow the provisioning page until it says **Finished**.

**Back** returns to an earlier step, and you can click a step's name to jump to it. Each step is checked before **Next** moves on.

## Step 1: Identity & Domains

### Owner

Every website belongs to a **client** account, which owns its files and counts it against the client's plan.

- **Administrators** choose an existing client. Each one is listed with its plan, and "no room" when the plan allows no more websites. **New Client** creates one without leaving the page: a username (3 to 32 characters: lowercase letters, numbers and underscores), an email, a plan, and a password. Leave the password blank and a strong one is generated. The new client's password is shown **once**, in that dialog: copy it before pressing **Done**.
- **Clients** create websites for themselves; there is no owner choice. The form shows their plan's limits. When the plan has no room left, the page says so at the top.

Below the owner, **Directory Structure Preview** shows where the website will live: the client's home folder, the website's Linux user (made from the start of the owner's username and the domain), the website's folder, and its document root, `public_html`. The user and the folders are created when the website is provisioned.

![Step 1 of Create Website: the Owner list with a client, its plan and its websites in use, the New Client button, and the Directory Structure Preview with the client home, the Linux user, the full path and the document root](/static/create_website_owner.png)

:::note[An administrator cannot own a website]
Websites live in a client's home folder on the server, which administrator accounts do not have. Pick or create a client for each website.
:::

### Primary domain

The main domain of the website, such as `example.com`, without `http://`. It becomes the website's name in the panel, the domain in the OpenLiteSpeed configuration, and the basis of the website's folder and database names.

Refused, with a message on the form:

- An IP address, a name without a dot, or a top-level domain shorter than two letters.
- Anything but ASCII letters, digits, dots and hyphens.
- A domain already used by another website on this server, as its primary domain or an alias.
- [The panel's own address](/website/proxy/#the-panels-own-address), when one is set on **Settings › Server**, **Identity** tab.

### Domain aliases (optional)

Other names that serve the same website, such as `www.example.com` or an old domain. **Add Domain Alias** adds one, the button beside it removes it. Up to 20 aliases; each follows the primary domain's rules. See [Domains](/website/domains/).

## Step 2: Website Type

The type is chosen once: to change it later, delete the website and create it again.

| Type | Best for | What it sets up |
|---|---|---|
| **PHP Application** | WordPress, Laravel, any PHP app | LiteSpeed's own PHP handler (`lsphp`) with the version you choose |
| **Reverse Proxy** | Node.js, Python, Go, or any HTTP application | OpenLiteSpeed forwarding every request to your application. See [Reverse Proxy](/website/proxy/). |
| **Static Site** | HTML, CSS and JavaScript, generated sites, documentation | Files served as they are, no server-side code |

### PHP Application

| Field | Default | Notes |
|---|---|---|
| **PHP Version** | The server's default | Only installed versions are listed. |
| **Memory Limit** | `256M` | |
| **Max Execution Time** | `300` seconds | 30 to 3600. |
| **Upload Max Size** | `64M` | |

Every PHP website starts with the server's PHP security settings: `open_basedir` limited to the owner's home folder, and the **Standard** list of disabled functions, which keeps WordPress working. Change them later on the website's **PHP** tab ([PHP settings](/website/phpsetting/)).

When no PHP version is installed, the PHP type is greyed out and only Static and Reverse Proxy can be chosen.

### Reverse Proxy

Reverse Proxy is offered only when the owner's plan has the **Reverse proxy** switch on (**Users › Plans**, off by default; see [Plans](/users/plans/)). A client whose plan does not include it sees "Your plan does not include reverse proxy websites." An administrator who picks such an owner sees "The selected owner's plan does not include reverse proxy websites.", and the review page refuses it.

| Field | Example | Notes |
|---|---|---|
| **Backend URL / Address** | `127.0.0.1:3000` | A **host and port only**: a path, a query or port `0` is refused. Your application receives each visitor's own path. |
| **Backend Protocol** | `HTTP` | `HTTP` for an application on this server; OpenLiteSpeed handles HTTPS for visitors. |
| **Enable WebSocket Support** | off | For live updates, chat, Socket.IO. Needs an `HTTP` backend. |

The backend can be on this server (`127.0.0.1`, `localhost`) or on your private network. Refused: this server's own web server (ports 80 and 443), KiwiPanel itself (port 8443), and cloud metadata addresses. The full rules are on the [Reverse Proxy](/website/proxy/) page.

KiwiPanel does not run your application. Put it in the website's `app/` folder and start it yourself as the website's user, for example with a systemd service. See [Your program](/website/proxy/#your-program).

:::tip[Your application does not need to be running yet]
KiwiPanel checks the backend's address, not whether it answers. Until the application listens, visitors get a **503**; it starts working the moment the application is up, with nothing to save.
:::

### Static Site

| Field | Default | Notes |
|---|---|---|
| **Document Root Subdirectory** | `public_html` | Where your files go, inside the website's folder. |
| **Index Files** | `index.html, index.htm` | Tried in order for a folder's address. |

## Step 3: Database

This step is shown to administrators always, and to a client only when their plan allows at least one database. The owner's plan is checked again on the review page, so a website for an owner whose plan has no databases is refused there.

### Application

PHP websites only. Set **Install on the new website** to **WordPress** to have WordPress installed as soon as the website is ready. It needs a database, so choosing it turns **Create a database** on (turning the database off clears the choice). Fill in **Site title**, **Administrator name** and **Administrator email**; **Install and turn on LiteSpeed Cache** is ticked by default.

A client sees this only when their plan includes the **App installer**. The install itself, and how to get the administrator's password from the success page, are described in [Installing WordPress](/website/create_wordpress/).

### Database (optional)

Switch on **Create a MariaDB database and a dedicated database user for this website**.

- **Database Name** and **Database User** are worked out by the server from the owner and the primary domain. The form shows them as a read-only preview, and the server works them out again when you confirm.
- **Character Set** `utf8mb4`; **Collation** blank means the character set's default (`utf8mb4_unicode_ci`).
- **Password**: generated. Reveal it from the website's **Database** tab once provisioning finishes. See [Database](/website/database/).

## Step 4: Review

**Review Website Configuration** lists the owner, the type and its settings, the domains, the Linux user and the folders, and the database. Everything is checked again here (domain availability, the owner's plan, the backend for a proxy site). If anything fails, you are sent back to the form with the reason, and **nothing has been created**.

The website's folders:

```
/home/<owner>/
└── <website user>/
    ├── public_html/    ← document root: your website's files
    ├── logs/           ← access and error logs
    ├── tmp/            ← temporary files
    └── app/            ← reverse proxy websites only: your program
```

## Provisioning

**Confirm & Create** starts provisioning. The page follows each step as it runs:

| Step | What happens |
|---|---|
| Reserving website record | The website is recorded in KiwiPanel. |
| Checking client home directory | The owner's home folder is in place. |
| Registering website user · Creating system account | The website's own Linux user. |
| Creating website directories | `public_html`, `logs`, `tmp` (and `app` for a proxy site), with their owners and modes. |
| Saving proxy backend | Reverse proxy sites only. |
| Configuring web server (vhost) | The OpenLiteSpeed configuration, checked by OpenLiteSpeed before it is used. |
| Recording website paths · Linking web server | The panel's records. |
| Assigning PHP version | PHP sites only. |
| Creating database | When you asked for one. |
| Reloading web server · Verifying website | OpenLiteSpeed reloads; the website is checked. |
| Finished | |

When WordPress was chosen, a **WordPress** card below follows its install once the website is ready.

![An image](/static/create_website.png)

### If provisioning fails

The page says why, and what was written is undone.

| Message | Meaning |
|---|---|
| **OpenLiteSpeed refused the website's configuration, so nothing was changed on the server. It said: …** | OpenLiteSpeed's own reason, with the file and line. Check the setting it names, then delete the website and create it again. |
| **The server's existing OpenLiteSpeed configuration is already broken (another virtual host fails validation)** | Another website's configuration is invalid, so no website can be added. Run `kiwipanel repair vhosts` on the server, then try again. |
| **The operation could not be completed. Cause: …** | Another failure, named by its cause. Delete the website to undo it, then create it again. |

## After creation

- **Point the DNS.** An `A` record (and `AAAA` for IPv6) for each domain and alias, pointing at the server's address. See [Domains](/website/domains/).
- **Enable HTTPS.** Once the DNS points here, issue a free Let's Encrypt certificate and switch **Force HTTPS** on. See [SSL](/website/ssl/).
- **Put your files in place** (PHP and static sites) with the **Files** tab: upload, or fetch from a URL. See [File Manager](/features/filemanager/) and [File Upload](/website/upload/). To upload with an SFTP program instead, turn on the website's **SFTP** tab ([SFTP](/website/sftp/), comes with the release after v0.9.52).
- **Proxy sites:** start your application on the backend address. Change the backend later in the **Proxy Backend** card of the **Settings** tab ([Reverse Proxy](/website/proxy/#the-proxy-backend-card)).

:::caution[Save the passwords]
A new client's password is shown once, in the **Create New Client** dialog. The database password can be revealed again from the website's **Database** tab.
:::

### The website's tabs

Open the website from **Websites › All Websites**. Which tabs it has depends on its type:

| Tab | PHP | Static | Proxy | Page |
|---|---|---|---|---|
| **Files** | yes | yes | yes | [File Manager](/features/filemanager/) |
| **Terminal** (when turned on in **Settings › General**) | yes | yes | yes | [Website terminal](/website/terminal/) |
| **Logs** | yes | yes | yes | [Logs tab](/website/log/) |
| **SSL** | yes | yes | yes | [SSL](/website/ssl/) |
| **Domains** | yes | yes | yes | [Domains](/website/domains/) |
| **Database** | yes | yes | yes | [Database](/website/database/) |
| **Backups** | yes | yes | yes | [The Backups tab](/website/backup/) |
| **Cron jobs** (comes with v0.9.52) | yes | yes | yes | [Cron jobs](/website/cron/) |
| **PHP** | yes | | | [PHP settings](/website/phpsetting/) |
| **Apps** | yes | | | [Installing WordPress](/website/create_wordpress/) |
| **Rewrite Rules** | yes | yes | | [Rewrite rules](/website/rewrite-rules/) |
| **Reverse Proxy** | yes | | | [Path-scoped rules](/website/proxy/#path-scoped-rules) |
| **.htaccess Check** and **.htaccess Convert** | yes | | | [.htaccess check](/website/htaccess-check/) |
| **Activity** | yes | yes | yes | [Activity](/website/activity/) |
| **Settings** | yes | yes | yes | [Settings](/website/settings/) |

:::note[Some website settings are not applied yet]
Several cards of the **Settings** tab are saved but change nothing on the web server yet: suspending a website only marks it, and it stays online. [The Settings tab](/website/settings/) says which cards work. This is planned; see the [roadmap](/roadmap/). The index files chosen for a static site at creation are applied.
:::

## Deleting a website

Use **Delete** on the website (in the website list, on its overview, or in the **Danger Zone** of its **Settings** tab), then type the website's name to confirm.

### Recently deleted

A deleted website does not disappear at once. It goes offline and waits in **Websites › Recently deleted** for a grace period, **14 days** by default, where a full administrator can restore it exactly as it was. When the period ends it is removed for good, with its files and databases. See [Recently deleted](/website/recently-deleted/).

### The delete dialog

- **Delete it permanently now** skips Recently deleted and removes the website at once, for when the domain or the space is needed. This cannot be undone.
- **Back up the databases** (ticked by default) keeps a dump of each database, taken when the website is removed for good. If a backup fails, no database is dropped.
- **Also delete its backups on the server** (full administrators only, unticked by default, shown only when the website has backups) removes its website archives and database backups too. Left unticked, they stay listed on **Backups › This server** under **Leftovers**, where they can be deleted later. The database backups the delete itself takes are always kept.

A website removed for good can be made again by a full administrator from **Backups › Restore**, **Deleted websites**, from a backup that still exists. See [Restore](/backups/restore/).

:::danger
Once a website is removed for good, its files are gone, apart from the backups described above. Download any files you need first.
:::

## Who can do this

- **Administrators** create websites for any client, and create clients from the wizard.
- **Clients** create websites for themselves, within their plan: its number of websites, domains and databases, and its **Reverse proxy** and **App installer** switches.
- **Demo accounts** can open the wizard but not create anything.
- Restoring from **Recently deleted** and re-creating a deleted website are for full administrators.

## Troubleshooting

| Symptom | Likely cause |
|---|---|
| The domain shows a default KiwiPanel page | The DNS points here but the website was not created for that name (check the spelling, or add it as an alias). |
| The domain does not open at all | The DNS does not point at this server yet. Changes usually apply within minutes, sometimes hours. |
| **Reverse Proxy** is greyed out | The owner's plan does not include reverse proxy websites. An administrator switches **Reverse proxy** on in the plan. |
| No **Database** step | The client's plan allows no databases. |
| A reverse proxy site answers **503** | Your application is not listening on the backend address. |
| A reverse proxy site hangs, then **500** after about 5 minutes | Your application accepted the connection and never answered. See [Reverse Proxy](/website/proxy/#when-the-backend-is-down-or-slow). |
| "A website for this domain already exists" | The domain or alias belongs to another website on this server. |
| "… is KiwiPanel's own address on this server" | That hostname is the panel's address; use another name. |
