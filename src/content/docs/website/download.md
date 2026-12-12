---
title: "Download Remote File (Fetch URL)"
description: "Download a file from a web address straight into a website's folder with the file manager's Fetch URL, and what limits and checks apply."
lastUpdated: 2026-12-12
---

**Fetch URL** in the file manager has the server download a file from a web address straight into the folder you are in, as `wget` would, without going through your computer. Useful for a release archive, a backup kept elsewhere, or any public file.

## Quick start

1. Open the website's **Files** tab and go to the folder the file should land in.
2. Press **Fetch URL** in the toolbar. The **Download Remote File** dialog opens.
3. Enter the **URL**. Optionally fill in **Save as**; leave it blank to keep the file's own name.
4. Press **Download**. A progress bar shows the percentage, the speed and the time left. When it ends, the file appears in the folder.

**Destination** in the dialog shows the folder the file goes to: always the current folder.

## Limits

| Limit | Value |
|-------|-------|
| Largest file | 10 GB |
| Longest download | 60 minutes |
| Downloads at once | 3 on the whole server; a fourth is refused with "Too many concurrent downloads, please try again later" |
| Addresses | `http://` and `https://` only |
| Free disk space | A download is refused when less than 512 MB is free on the website's disk |
| Redirects | At most 10 |

When disk limits are enforced (**Users › Disk limits**), a client's download also stops at the room left in their plan. A file whose size is known in advance and does not fit is refused before anything is written; one whose size is not known is stopped when it reaches the room. A single download may take at most 2 GB of a client's room at once: for a larger file, upload it instead. Nothing is kept from a refused or stopped download. An administrator downloading into a client's website is never stopped by the plan. See [Disk limits](/users/disk-limits/).

## The file's name

The file is named by the first of:

1. What you typed in **Save as**.
2. The name the remote server suggests (its `Content-Disposition` header).
3. The last part of the URL, for example `wordpress-6.5.tar.gz` from `https://example.com/wordpress-6.5.tar.gz`.
4. `download`, when nothing else gives a name.

Slashes, `..` and control characters are removed from the name.

:::caution[A file of the same name is replaced]
If the folder already holds a file of that name, the download replaces it without asking. Rename the old file first, or fill in **Save as**, to keep it.
:::

## What is checked

- Only `http://` and `https://` addresses. `file://`, `ftp://` and others are refused.
- The address must lead to a public server. A name that resolves to this server or a private network (`127.0.0.0/8`, `10/8`, `172.16/12`, `192.168/16`, `169.254/16`, `::1`, `fc00::/7`, `fe80::/10`) is refused, so a download cannot reach services that are not meant to be public. Every redirect is checked the same way.
- HTTPS certificates are checked: a server with an expired or self-signed certificate is refused.
- The file is written under a temporary name and gets its real name only when complete. A failed download leaves nothing behind.
- The file belongs to the website's user, mode `644`.

KiwiPanel does not scan downloaded files. Download only what you trust, as you would with `wget`.

There is no resume: a download that fails starts again from the beginning. The bytes count toward the server's own bandwidth, not your computer's.

## Who can do this

- A website's **owner** and **administrators**, on the website's **Files** tab, into that website's folders.
- The **root administrator**, in the rescue file manager (**System › File Manager**), anywhere on the server, with the [rescue token](/features/rescue-token/). See [Rescue terminal and file manager](/system/rescue-terminal/).
- Demo accounts cannot download.

## Troubleshooting

| Message or symptom | What to do |
|---|---|
| "URL resolves to a private/reserved IP address (blocked for security)" | The address leads to this server or a private network. Use a public address. |
| "redirect target resolves to private IP (blocked)" | The server redirected to a private address. Use another source. |
| "Insufficient disk space: … free (minimum 512 MB required)" | Free some space on the server first. |
| "File too large: … (max 10 GB)" | Download it another way, for example in the website's terminal. |
| "Too many concurrent downloads, please try again later" | Three downloads are running on the server. Wait for one to end. |
| "Remote server returned: 404 Not Found" (or another code) | The address is wrong, or the server refuses automated downloads. |
| A download that redirects to another host fails, often with a certificate error | KiwiPanel connects to the first host's address even after a redirect to another host. Use the final address (the one your browser ends up at). |
| Refused or stopped with the plan's figures | The client's plan has no room left. Delete files, or ask an administrator. |
