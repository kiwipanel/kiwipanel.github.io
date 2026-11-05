---
title: Creating a Website
description: Create a PHP, reverse proxy or static website in KiwiPanel, with its domain, owner and optional database, and follow its provisioning step by step.
---

# Creating a Website

Creating a website takes three screens: **fill in the form**, **review**, **confirm**. KiwiPanel then sets up everything on the server: an isolated Linux user, the website's folders, the OpenLiteSpeed configuration and, if you asked for one, a MariaDB database.

## Quick start

1. **Websites** in the sidebar → **Create Website**.
2. Fill in the form and press **Review & Continue**.
3. Check the **Review Website Configuration** page and press **Confirm & Create**.
4. Follow the provisioning page until it says **Finished**.

## Step 1: the form

### Owner

Every website belongs to a **client** account, which owns its files and counts it against the client's plan.

- **Administrators** choose an existing client, or create one with **Create New Client**: a username (3 to 32 characters: lowercase letters, numbers and underscores), an email, a plan, and a password. Leave the password blank and a strong one is generated. The new client's password is shown **once**, in that dialog: copy it before closing.
- **Clients** create websites for themselves; there is no owner choice.

::: info An administrator cannot own a website
Websites live in a client's home folder on the server, which administrator accounts do not have. Pick or create a client for each website.
:::

### Primary domain

The main domain of the website, such as `example.com`, without `http://`. It becomes the website's name in the panel, the domain in the OpenLiteSpeed configuration, and the basis of the website's folder and database names.

Refused, with a message on the form:

- An IP address, a name without a dot, or a top-level domain shorter than two letters.
- Anything but ASCII letters, digits, dots and hyphens.
- A domain already used by another website on this server, as its primary domain or an alias.
- [The panel's own address](./proxy.md#the-panel-s-own-address), when one is set under **Settings → Server → Identity**.

### Domain aliases (optional)

Other names that serve the same website, such as `www.example.com` or an old domain. **Add Domain Alias** adds one, ✕ removes it. Up to 20 aliases; each follows the primary domain's rules.

### Website type

The type is chosen once: to change it later, delete the website and create it again.

| Type | Best for | What it sets up |
|---|---|---|
| **PHP Application** | WordPress, Laravel, any PHP app | LiteSpeed's own PHP handler (`lsphp`) with the version you choose |
| **Reverse Proxy** | Node.js, Python, Go, or any HTTP application | OpenLiteSpeed forwarding every request to your application. See [Reverse Proxy](./proxy.md). |
| **Static Site** | HTML, CSS and JavaScript, generated sites, documentation | Files served as they are, no server-side code |

#### PHP Application

| Field | Default | Notes |
|---|---|---|
| **PHP Version** | The server's default | Only installed versions are listed. |
| **Memory Limit** | `256M` | |
| **Max Execution Time** | `300` seconds | |
| **Upload Max Size** | `64M` | |

Every PHP website starts with the server's PHP security settings: `open_basedir` limited to the owner's home folder, and the **Standard** list of disabled functions, which keeps WordPress working. All of it can be changed later on the website's **PHP** tab.

#### Reverse Proxy

| Field | Example | Notes |
|---|---|---|
| **Backend URL / Address** | `127.0.0.1:3000` | A **host and port only**: a path, a query or port `0` is refused. Your application receives each visitor's own path. |
| **Backend Protocol** | `http` | `http` for an application on this server; OpenLiteSpeed handles HTTPS for visitors. |
| **Enable WebSocket Support** | on | For live updates, chat, Socket.IO. Needs an `http` backend. |

The backend can be on this server (`127.0.0.1`, `localhost`) or on your private network. Refused: this server's own web server (ports 80 and 443), KiwiPanel itself (port 8443), and cloud metadata addresses. The full rules, response headers, timeouts and what to expect when your application is down are on the [Reverse Proxy](./proxy.md) page.

::: tip Your application does not need to be running yet
KiwiPanel checks the backend's address, not whether it answers. Until the application listens, visitors get a **503**; it starts working the moment the application is up, with nothing to save.
:::

#### Static Site

| Field | Default | Notes |
|---|---|---|
| **Document Root Subdirectory** | `public_html` | Where your files go, inside the website's folder. |
| **Index Files** | `index.html, index.htm` | Tried in order for a folder's address. |

### Database (optional)

Tick **Create a database** to create a MariaDB database with the website.

- **Database name** and **user** are worked out by the server from the owner and the primary domain. The form shows them as a read-only preview, and the review page works them out again.
- **Character set** `utf8mb4`, **collation** `utf8mb4_unicode_ci` by default.
- **Password**: generated. It is shown once when provisioning finishes, and can be revealed again from the website's **Database** tab.

::: info Who sees this step
Administrators always see it, because they can give the website to any client. A client sees it only when their plan allows at least one database. The owner's plan is checked again on the review page, so a website for an owner whose plan has no databases is refused there.
:::

## Step 2: review

**Review Website Configuration** lists the owner, the type and its settings, the domains, the Linux user and the folders, and the database. Everything is checked again here (domain availability, the owner's plan, the backend for a proxy site). If anything fails, you are sent back to the form with the reason, and **nothing has been created**.

The website's folders:

```
/home/<owner>/
└── <website user>/
    ├── public_html/    ← document root: your website's files
    ├── logs/           ← access and error logs
    └── tmp/            ← temporary files
```

## Step 3: confirm and provisioning

**Confirm & Create** starts provisioning. The page follows each step as it runs:

| Step | What happens |
|---|---|
| Reserving website record | The website is recorded in KiwiPanel. |
| Checking client home directory | The owner's home folder is in place. |
| Registering website user · Creating system account | The website's own Linux user. |
| Creating website directories | `public_html`, `logs`, `tmp`, with their owners and modes. |
| Saving proxy backend | Reverse proxy sites only. |
| Configuring web server (vhost) | The OpenLiteSpeed configuration, checked by OpenLiteSpeed before it is used. |
| Recording website paths · Linking web server | The panel's records. |
| Assigning PHP version | PHP sites only. |
| Creating database | When you asked for one. |
| Reloading web server · Verifying website | OpenLiteSpeed reloads; the website is checked. |
| Finished | |

### If provisioning fails

The page says why, and what was written is undone.

| Message | Meaning |
|---|---|
| **OpenLiteSpeed refused the website's configuration, so nothing was changed on the server. It said: …** | OpenLiteSpeed's own reason, with the file and line. Check the setting it names, then delete the website and create it again. |
| **The server's existing OpenLiteSpeed configuration is already broken (another virtual host fails validation)** | Another website's configuration is invalid, so no website can be added. Run `kiwipanel repair vhosts` on the server, then try again. |
| **The operation could not be completed. Cause: …** | Another failure, named by its cause. Delete the website to undo it, then create it again. |

## After creation

- **Point the DNS.** An `A` record (and `AAAA` for IPv6) for each domain and alias, pointing at the server's address.
- **Enable HTTPS.** On the website's **SSL** tab, issue a free Let's Encrypt certificate once the DNS points here, then switch **Force HTTPS** on.
- **Upload files** (PHP and static sites) with the **Files** tab or by SFTP as the website user.
- **Proxy sites:** start your application on the backend address; change it later on **Settings → Proxy Backend** ([Reverse Proxy](./proxy.md)).
- **PHP sites:** PHP version and settings on the **PHP** tab.

::: warning Save the passwords
A new client's password is shown once, in the **Create New Client** dialog. The database password is shown once when provisioning finishes, and can be revealed again from the website's **Database** tab.
:::

## Deleting a website

**Websites** → the website → **Delete**, then type the website's name to confirm.

- The website's files, settings, and all of its databases with their users are removed.
- **A backup of each database is taken first** and always kept. If a backup fails, no database is dropped. To bring the data back, create the website again under the same owner and domain, then use **Restore…** on its **Database** tab.
- **Also delete its backups on the server** (administrators, unticked by default) removes the website's archives and backups too. Left unticked, they stay listed on the **Backups** page under **Leftovers**, where they can be deleted later.

::: danger
Deleting a website cannot be undone, apart from the database backups described above. Download any files you need first.
:::

## Troubleshooting

| Symptom | Likely cause |
|---|---|
| The domain shows a default KiwiPanel page | The DNS points here but the website was not created for that name (check the spelling, or add it as an alias). |
| The domain does not open at all | The DNS does not point at this server yet. Changes usually apply within minutes, sometimes hours. |
| A reverse proxy site answers **503** | Your application is not listening on the backend address. |
| A reverse proxy site hangs, then **500** after about 5 minutes | Your application accepted the connection and never answered. See [Reverse Proxy](./proxy.md#when-the-backend-is-down-or-slow). |
| "A website for this domain already exists" | The domain or alias belongs to another website on this server. |
| "… is KiwiPanel's own address on this server" | That hostname is the panel's address; use another name. |

## Related

- [Reverse Proxy](./proxy.md): proxy websites and path rules in full.
